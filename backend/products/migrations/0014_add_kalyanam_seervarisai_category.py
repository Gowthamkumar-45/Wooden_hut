from django.db import migrations

# Starter sub-categories so the new collection isn't empty in the menu.
# Product pages filter by sub-category slug across all categories, so each
# name here must not slugify to an existing sub-category under another room
# (e.g. Bedroom's "dressing-table") — hence the "Seervarisai" prefix.
# Admins can delete any of these or add more from the Categories page.
STARTER_SUBCATEGORIES = [
    ('complete-seervarisai-set', 'Complete Seervarisai Set'),
    ('seervarisai-cot', 'Seervarisai Cot'),
    ('seervarisai-bureau', 'Seervarisai Bureau'),
    ('seervarisai-dressing-table', 'Seervarisai Dressing Table'),
    ('seervarisai-pooja-unit', 'Seervarisai Pooja Unit'),
    ('seervarisai-oonjal', 'Seervarisai Oonjal'),
]


def add_kalyanam_seervarisai(apps, schema_editor):
    Category = apps.get_model('products', 'Category')
    SubCategory = apps.get_model('products', 'SubCategory')
    category, _ = Category.objects.get_or_create(
        slug='kalyanam-seervarisai',
        defaults={'name': 'Kalyanam Seervarisai'},
    )
    for slug, name in STARTER_SUBCATEGORIES:
        SubCategory.objects.get_or_create(category=category, slug=slug, defaults={'name': name})


def noop_reverse(apps, schema_editor):
    # Deliberately left as a no-op — same reasoning as 0012/0013: once the
    # storefront menu links to this category, rolling back should not delete
    # it (and any sub-categories/products an admin has since added under it).
    pass


class Migration(migrations.Migration):

    dependencies = [
        ('products', '0013_add_photo_frames_category'),
    ]

    operations = [
        migrations.RunPython(add_kalyanam_seervarisai, noop_reverse),
    ]
