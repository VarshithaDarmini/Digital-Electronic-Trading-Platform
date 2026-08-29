from django.db import models


class Product(models.Model):
    CATEGORY_CHOICES = [
        ('laptop', 'Laptops'),
        ('smartphone', 'Smartphones'),
        ('tv', 'TVs'),
        ('audio', 'Audio'),
        ('camera', 'Cameras'),
        ('gaming', 'Gaming'),
        ('wearable', 'Wearables'),
        ('accessory', 'Accessories'),
    ]
    CONDITION_CHOICES = [
        ('new', 'New'),
        ('like_new', 'Like New'),
        ('excellent', 'Excellent'),
        ('good', 'Good'),
        ('fair', 'Fair'),
    ]

    brand = models.CharField(max_length=100)
    name = models.CharField(max_length=200)
    category = models.CharField(max_length=20, choices=CATEGORY_CHOICES)
    condition = models.CharField(max_length=20, choices=CONDITION_CHOICES, default='new')
    price = models.DecimalField(max_digits=10, decimal_places=2)
    original_price = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)
    image = models.URLField(max_length=500)
    description = models.TextField(blank=True, default='')
    rating = models.DecimalField(max_digits=3, decimal_places=1, default=4.0)
    review_count = models.PositiveIntegerField(default=0)
    stock = models.PositiveIntegerField(default=10)
    warranty = models.CharField(max_length=100, blank=True, default='1 Year Manufacturer Warranty')

    # Specifications (kept flexible/simple rather than one giant model)
    processor = models.CharField(max_length=150, blank=True, default='')
    ram = models.CharField(max_length=50, blank=True, default='')
    storage = models.CharField(max_length=50, blank=True, default='')
    display = models.CharField(max_length=150, blank=True, default='')
    gpu = models.CharField(max_length=150, blank=True, default='')
    battery = models.CharField(max_length=100, blank=True, default='')
    weight = models.CharField(max_length=50, blank=True, default='')
    operating_system = models.CharField(max_length=100, blank=True, default='')

    tags = models.CharField(max_length=300, blank=True, default='',
                             help_text="comma separated use-case tags e.g. programming,gaming,student")

    is_featured = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.brand} {self.name}"

    @property
    def discount_percent(self):
        if self.original_price and self.original_price > self.price:
            return round((1 - (self.price / self.original_price)) * 100)
        return 0

    @property
    def in_stock(self):
        return self.stock > 0


class ProductImage(models.Model):
    product = models.ForeignKey(Product, related_name='gallery', on_delete=models.CASCADE)
    image = models.URLField(max_length=500)

    def __str__(self):
        return f"Image for {self.product}"
