from django.contrib.auth.models import User
from rest_framework.test import APITestCase

from products.models import Category, SubCategory, Product, Review


class ReviewPrivacyTests(APITestCase):
    """Reviewers' email and phone numbers, and unapproved reviews, are for
    the admin panel only — never sent to the public website."""

    def setUp(self):
        # Unique names: a data migration already creates the main categories.
        category = Category.objects.create(name='Privacy Test Room')
        sub = SubCategory.objects.create(category=category, name='Privacy Test Cot')
        self.product = Product.objects.create(
            name='Teak Cot', slug='teak-cot', category=category, sub_category=sub,
            description='A cot.', material='Teak Wood', color='Brown',
        )
        self.approved = Review.objects.create(
            product=self.product, name='Asha', email='asha@example.com',
            phone_number='9876543210', subject='Lovely', rating=5,
            review='Beautiful finish and on-time delivery.', is_approved=True,
        )
        self.pending = Review.objects.create(
            product=self.product, name='Ravi', email='ravi@example.com',
            phone_number='9123456780', subject='Waiting', rating=4,
            review='Not approved yet, should stay hidden.', is_approved=False,
        )
        self.admin = User.objects.create_user('staff', password='pass-12345')

    def test_public_review_list_hides_contact_details_and_pending(self):
        res = self.client.get('/api/reviews/', {'product': self.product.id})
        self.assertEqual(res.status_code, 200)
        self.assertEqual([r['id'] for r in res.data], [self.approved.id])
        review = res.data[0]
        self.assertNotIn('email', review)
        self.assertNotIn('phone_number', review)
        self.assertEqual(review['name'], 'Asha')
        self.assertEqual(review['product_name'], 'Teak Cot')
        self.assertEqual(review['product_slug'], 'teak-cot')
        self.assertNotIn('asha@example.com', res.content.decode())

    def test_public_review_detail_hides_contact_details(self):
        res = self.client.get(f'/api/reviews/{self.approved.id}/')
        self.assertEqual(res.status_code, 200)
        self.assertNotIn('email', res.data)
        self.assertNotIn('phone_number', res.data)

    def test_public_product_detail_hides_pending_reviews_and_contact_details(self):
        res = self.client.get(f'/api/products/{self.product.slug}/')
        self.assertEqual(res.status_code, 200)
        reviews = res.data['reviews']
        self.assertEqual([r['id'] for r in reviews], [self.approved.id])
        self.assertNotIn('email', reviews[0])
        self.assertNotIn('phone_number', reviews[0])
        body = res.content.decode()
        self.assertNotIn('ravi@example.com', body)
        self.assertNotIn('asha@example.com', body)

    def test_admin_still_sees_everything(self):
        self.client.force_authenticate(self.admin)
        res = self.client.get('/api/reviews/', {'product': self.product.id})
        self.assertEqual({r['id'] for r in res.data}, {self.approved.id, self.pending.id})
        by_id = {r['id']: r for r in res.data}
        self.assertEqual(by_id[self.pending.id]['email'], 'ravi@example.com')
        self.assertEqual(by_id[self.pending.id]['phone_number'], '9123456780')

        res = self.client.get(f'/api/products/{self.product.slug}/')
        self.assertEqual({r['id'] for r in res.data['reviews']}, {self.approved.id, self.pending.id})
        self.assertIn('email', res.data['reviews'][0])

    def test_public_can_still_submit_a_review_with_email(self):
        res = self.client.post('/api/reviews/', {
            'product': self.product.id, 'name': 'Meena', 'email': 'meena@example.com',
            'subject': 'Great', 'rating': 5, 'review': 'Really happy with the dining set.',
        }, format='json')
        self.assertEqual(res.status_code, 201)
        saved = Review.objects.get(name='Meena')
        self.assertEqual(saved.email, 'meena@example.com')
        self.assertFalse(saved.is_approved)
        self.assertNotIn('email', res.data)
