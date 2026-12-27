# Component reference

The snippets under `components/` are extraction references. The runnable pages already contain their markup. Paths in the snippets resolve from the components folder. Copy an updated fragment into its standalone pages with the correct relative depth, or move to the includes in [the migration guide](django-integration.md). Editing a reference by itself does not change a page.

| Fragment | Inputs and behavior |
| --- | --- |
| header | Announcement, brand, GET search, Bootstrap account menu, bag count. This composite already contains navbar, mobile navigation and drawer. |
| navbar | Desktop category disclosure, subcategory URLs, campaign and support number. Keep the toggle before the menu for Tab order. Escape closes it. |
| mobile-navigation | Bootstrap offcanvas with native details for expandable groups. Match the menu ID with the header trigger. |
| footer | Service links, contact information, newsletter, top link and an unrendered comment for approved badges. |
| product-card | One article per product. Keep data-product-id equal to the numeric catalog index, data.value in whole toman and actions outside the product link. |
| category-card | Replace the image, caption and cat query. The tone class selects a tinted background. |
| filters | Place inside the same GET form as sorting. Keep the mobile trigger outside the offcanvas but inside the form. |
| pagination | Replace links with the current query plus a new page number. |
| breadcrumb | Use a labeled navigation landmark. The last item represents the current page. |
| sidebar | Account links scroll horizontally on small screens. Mark the current link with aria-current. |
| cart-drawer | A single Bootstrap offcanvas per page. The shared cart renderer fills data-cart on the page and in the drawer. |
| notification | One polite status area per page. Keep the native dialog alongside it. |

## Contracts

- Keep one copy of each shell ID per document. Repeated cards use classes and data attributes. Buttons with data-act are delegated in main.js. A data-product-id ancestor supplies context.
- To add a sample item, append to catalog.json using the next zero-based ID. Supply two WebP views named N.webp and altN.webp and duplicate a product page. Change its metadata, breadcrumb, model, variants, attributes, links and availability. Add the card to the three listing pages, both wishlists and relevant shelves. Sync the filter options. Prices, names and stock in static HTML must agree with the catalog.
- data-form identifies a POST demo. Use named inputs, explicit submit buttons, labels and a status element. The validation handler normalizes Persian mobile and postal digits. Add a dedicated handler before connecting any submission to a real service.
- Horizontal product shelves use CSS scroll snap with touch scrolling and desktop arrows. The hero uses Swiper with manual navigation only. Set data-until to an ISO timestamp with offset. A countdown ending changes the label only. Product prices remain sample catalog data.
