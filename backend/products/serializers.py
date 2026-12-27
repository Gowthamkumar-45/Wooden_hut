from rest_framework import serializers
from products.models import Product, Category, SubCategory, Review, MediaItem, MakingVideo

class MediaItemSerializer(serializers.ModelSerializer):
    class Meta:
        model = MediaItem
        fields = '__all__'

class MakingVideoSerializer(serializers.ModelSerializer):
    class Meta:
        model = MakingVideo
        fields = '__all__'

class SubCategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = SubCategory
        fields = ['id', 'name', 'slug', 'category']
        read_only_fields = ['slug']

class CategorySerializer(serializers.ModelSerializer):
    subcategories = SubCategorySerializer(many=True, read_only=True)
    class Meta:
        model = Category
        fields = ['id', 'name', 'slug', 'subcategories']
        read_only_fields = ['slug']

def is_admin_request(context):
    """True when the request comes from someone logged in to the admin panel.

    Every login on this site is an admin-panel account (there is no public
    sign-up), so "logged in" means staff.
    """
    request = (context or {}).get('request')
    user = getattr(request, 'user', None)
    return bool(user and user.is_authenticated)


class ReviewSerializer(serializers.ModelSerializer):
    # A reviewer's email and phone number are for the admin panel only. The
    # review form still collects them, but they are never sent back to the
    # public website (the form promises "Your email address will not be
    # published").
    PRIVATE_FIELDS = ('email', 'phone_number')

    product_name = serializers.ReadOnlyField(source='product.name')
    # Lets the Reviews page link each review to its product page.
    product_slug = serializers.ReadOnlyField(source='product.slug')
    class Meta:
        model = Review
        fields = ['id', 'product', 'product_name', 'product_slug', 'name', 'email', 'phone_number', 'subject', 'rating', 'review', 'is_approved', 'created_at']

    def to_representation(self, instance):
        data = super().to_representation(instance)
        if not is_admin_request(self.context):
            for field in self.PRIVATE_FIELDS:
                data.pop(field, None)
        return data

# Lightweight serializer for list views — no nested reviews
class ProductListSerializer(serializers.ModelSerializer):
    category_name = serializers.ReadOnlyField(source='category.name')
    sub_category_name = serializers.ReadOnlyField(source='sub_category.name')

    class Meta:
        model = Product
        fields = [
            'id', 'name', 'slug', 'description', 'material', 'color',
            'main_image', 'in_stock', 'category', 'category_name',
            'sub_category', 'sub_category_name', 'created_at'
        ]

# Full serializer for detail view — includes reviews
class ProductSerializer(serializers.ModelSerializer):
    category_name = serializers.ReadOnlyField(source='category.name')
    category_slug = serializers.ReadOnlyField(source='category.slug')
    sub_category_name = serializers.ReadOnlyField(source='sub_category.name')
    sub_category_slug = serializers.ReadOnlyField(source='sub_category.slug')
    reviews = serializers.SerializerMethodField()

    class Meta:
        model = Product
        fields = '__all__'

    def get_reviews(self, obj):
        # The public only sees approved reviews (same rule as /api/reviews/);
        # the admin panel sees them all. Uses the prefetched reviews.
        reviews = obj.reviews.all()
        if not is_admin_request(self.context):
            reviews = [r for r in reviews if r.is_approved]
        return ReviewSerializer(reviews, many=True, context=self.context).data

    def validate(self, attrs):
        category = attrs.get('category', getattr(self.instance, 'category', None))
        sub_category = attrs.get('sub_category', getattr(self.instance, 'sub_category', None))
        if category and sub_category and sub_category.category_id != category.id:
            raise serializers.ValidationError({
                'sub_category': f"'{sub_category.name}' does not belong to category '{category.name}'."
            })
        return attrs
