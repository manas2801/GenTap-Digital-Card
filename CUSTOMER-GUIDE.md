
# GenTap – Customer Setup Guide

## 1. Adding a new customer

Open:

`src/data/customers.js`

Add a new customer object inside the `customers` array.

## 2. Customer information

Each customer record supports:

- `id`: Unique customer identifier.
- `slug`: Unique URL name.
- `name`: Customer or business name.
- `tagline`: Short business introduction.
- `description`: About the customer.
- `logo`: Business logo image URL.
- `profileImage`: Profile photo URL.
- `coverImage`: Cover/banner image URL.

## 3. Customer theme

Each customer can have individual colours and fonts.

Example:

```javascript
theme: {
  primary: '#073F35',
  secondary: '#F2B44B',
  background: '#F8F4E9',
  text: '#052F28',
  font: 'DM Sans',
},
```

## 4. Customer buttons

Each customer can have different buttons.

Supported icon names include:

- website
- whatsapp
- instagram
- linkedin
- location
- email
- phone
- brochure
- facebook
- youtube
- catalogue

Example:

```javascript
buttons: [
  {
    id: 'website',
    label: 'Visit Our Website',
    icon: 'website',
    url: 'https://yourwebsite.com',
    enabled: true,
  },
],
```

Set `enabled` to `false` to hide a button.

## 5. Customer URL

Each customer receives a unique page URL:

`https://gentap-digital-card.vercel.app/p/customer-slug`

Replace `customer-slug` with the customer's actual slug.

Example:

`https://gentap-digital-card.vercel.app/p/sample-cafe`

## 6. QR code

Every customer page automatically generates its own QR code.

The QR code opens that customer's unique GenTap page.

## 7. Important rules

1. Every customer must have a unique ID.
2. Every customer must have a unique slug.
3. Use real customer links before publishing.
4. Use publicly accessible image URLs.
5. Keep the existing customer records when adding new customers.
6. Do not delete existing records unless the customer page should be retired.

## 8. Updating customer information

Edit the relevant customer record in `src/data/customers.js`.

Save the changes, commit them to GitHub, and push to the connected production branch.

Vercel can then deploy the updated website automatically.

## 9. Phase 1 limitations

- Customer records are managed through the source code.
- There is no customer dashboard in Phase 1.
- There is no self-service customer editing.
- A developer or authorized GitHub collaborator must update customer information.
