# Moving Bazarino into Django

These are conversion examples for a future project. Route names and model fields are illustrative. No Django installation is needed for this distribution.

## Shell and includes

Move the HTML shell into templates/base.html. Keep the Persian root, viewport, font preload and ordered styles. Move the contents between the content markers to child templates. Load static in every template that uses it. Copy static/shop to an installed staticfiles location. Configure STATIC_URL and the deployment's collectstatic destination. Uploaded product photos and article covers belong in media storage.

```django
{% load static %}
<!DOCTYPE html>
<html lang="fa" dir="rtl">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{% block title %}بازارینو{% endblock %}</title>
  <link rel="canonical" href="{{ canonical_url }}">
  <link rel="stylesheet" href="{% static 'shop/vendor/bootstrap.rtl.min.css' %}">
  <link rel="stylesheet" href="{% static 'shop/vendor/bootstrap-icons.min.css' %}">
  {% block vendor_css %}{% endblock %}
  <link rel="stylesheet" href="{% static 'shop/css/variables.css' %}">
  <link rel="stylesheet" href="{% static 'shop/css/base.css' %}">
  <link rel="stylesheet" href="{% static 'shop/css/store.css' %}">
  <link rel="stylesheet" href="{% static 'shop/css/responsive.css' %}">
</head>
<body id="top">
  <a class="visually-hidden-focusable" href="#content">پرش به محتوا</a>
  {% include "partials/header.html" %}
  <main class="wrap" id="content">{% block content %}{% endblock %}</main>
  {% include "partials/footer.html" %}
  {% for message in messages %}
    {% include "partials/notification.html" with text=message %}
  {% endfor %}
  <script defer src="{% static 'shop/vendor/bootstrap.bundle.min.js' %}"></script>
  {% block scripts %}{% endblock %}
</body>
</html>
```

Extract the three nested elements from the composite header and replace their original markup in place. Keep the search and account controls. Use the context's cart count and distinguish signed-in users.

```django
{% if user.is_authenticated %}
  <a href="{% url 'account:dashboard' %}">{{ user.get_full_name|default:user.username }}</a>
{% else %}
  <a href="{% url 'login' %}">ورود</a>
{% endif %}
{% include "partials/navbar.html" with categories=categories %}
{% include "partials/mobile-navigation.html" with categories=categories %}
{% include "partials/cart-drawer.html" with cart=cart %}
```

Use a context processor for header categories and cart summaries. Replace contact and social destinations with merchant settings. Render each message using an escaped status element such as `<div role="status">{{ text }}</div>`. A toast enhancement can read textContent. Do not feed user messages into HTML strings.

## Lists, filtering and pagination

```django
{% extends "base.html" %}
{% block title %}{{ category.name }} | بازارینو{% endblock %}
{% block content %}
  {% include "partials/breadcrumb.html" with current=category.name %}
  <h1>{{ category.name }}</h1>
  {% for child in children %}
    {% include "partials/category-card.html" with category=child %}
  {% endfor %}
  <form method="get" action="{% url 'shop:list' %}">
    {% include "partials/filters.html" with form=filter_form %}
    {{ filter_form.sort.label_tag }} {{ filter_form.sort }}
    <button type="submit">اعمال</button>
  </form>
  <div class="grid">
    {% for product in page_obj %}
      {% include "partials/product-card.html" with product=product only %}
    {% empty %}<p>محصولی یافت نشد.</p>{% endfor %}
  </div>
  {% include "partials/pagination.html" %}
{% endblock %}
```

Bind a Django form to request.GET. Validate q, cat, sub, brand, color, size, spec, rate, available, off, min and max. Normalize numeric digits before parsing. Map sort choices to an allowlist of ORM orderings and include a unique tie breaker. Apply filters before pagination. Use Paginator on the filtered queryset and get_page on the requested page. Build filter_query by copying request.GET, removing page and calling urlencode. Preserve validated selections in the controls. Reset page when filters change.

```django
{% if page_obj.has_previous %}
  <a href="?{{ filter_query }}&amp;page={{ page_obj.previous_page_number }}">قبلی</a>
{% endif %}
{% if page_obj.has_next %}
  <a href="?{{ filter_query }}&amp;page={{ page_obj.next_page_number }}">بعدی</a>
{% endif %}
```

Remove the standalone listing.js import when results come from Django. Replace the JSON search scan with a debounced GET to a named search suggestion view. Pass the reversed URL via a data attribute. Use textContent for labels and validate destinations.

## Product and form example

```django
{% load static l10n %}
<article class="product-card" data-product-id="{{ product.pk|unlocalize }}">
  <a href="{% url 'shop:product_detail' product.slug %}">
    {% if product.image %}
      <img src="{{ product.image.url }}" alt="{{ product.name }}" width="480" height="480" loading="lazy">
    {% else %}
      <img src="{% static 'shop/images/logo.svg' %}" alt="تصویر موجود نیست">
    {% endif %}
    <h3>{{ product.name }}</h3>
  </a>
  <data value="{{ product.price|unlocalize }}">{{ product.display_price }} تومان</data>
  {% if product.is_available %}
    <form method="post" action="{% url 'cart:add' product.pk %}">
      {% csrf_token %}
      <input type="hidden" name="quantity" value="1">
      <button type="submit">افزودن به سبد</button>
    </form>
  {% else %}<span>ناموجود</span>{% endif %}
</article>
```

Use the detail view for items requiring a variant. Loop through gallery images and available variants, submit the selected variant ID and quantity, and validate both against the parent product. Replace all static detail pages with this one template. Generate canonical, social metadata and Product or Article JSON-LD only from verified data, using safe serialization. Never publish demo reviews as real ratings.

## Accounts, cart and payment

1. Replace demo handlers in forms.js with Django forms and POST views. Put csrf_token inside every state-changing form, including contact, newsletter, wishlist, addresses, cart and logout. For same-origin fetch mutations send the CSRF token in X-CSRFToken. Render field errors next to labeled inputs and use redirect after success.
2. Connect Django authentication views for login, change and reset, and a validated registration form. Reset links require a real token and email service. Use login_required and filter orders, addresses and reviews by request.user before retrieving a record. In the account wrapper use `{% include "partials/sidebar.html" %}`. Remove the sample identity and sessionStorage profile/address code.
3. Replace store.js persistence with a session cart for guests or an owned database cart. Key lines by product and variant. Reconcile quantities explicitly at login. Replace array indexes with stable IDs. Return current line and summary data after every change, or redirect and render both cart views. Validate inventory, discount eligibility, shipping and currency server-side. Ignore client amounts.
4. Remove the checkout simulation, failure checkbox and status query logic. Reprice the cart, check availability, confirm price changes and persist immutable lines in a pending order. Use an atomic stock policy and an idempotent order submission key. Initiate the gateway request server-side outside a long transaction. Verify callbacks with the provider, check amount, currency and ownership, and process each transaction once. Clear the purchased cart only after confirmation. Render success or failure from the stored order state.
5. Keep Bootstrap, gallery, Swiper and menu behavior. Decouple those modules from the local catalog fetch before deploying. Load Swiper only in the home blocks. Replace raw string interpolation of sample catalog fields with escaped Django markup or DOM construction for external data. Test RTL, account isolation, CSRF failures, stale stock, payment retries and keyboard use on the deployed paths.
