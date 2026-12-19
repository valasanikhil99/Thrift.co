# THRIFT.CO

Vintage clothing storefront with product browsing, cart, checkout and order history.

[Open the storefront](https://thrift-co.vercel.app)

## Follow a shopping session through the code

| Step | Start here |
| --- | --- |
| Browse items | [Home](pages/Home.tsx) and [product details](pages/ProductDetails.tsx) |
| Review a selection | [Cart](pages/Cart.tsx) |
| Continue to checkout | [Checkout](pages/Checkout.tsx) |
| Review previous orders | [Order history](pages/OrderHistory.tsx) |

[Admin](pages/Admin.tsx) and [admin login](pages/AdminLogin.tsx) contain the management screens. The development server starts from [server.ts](server.ts).

## Local configuration

Review [.env.example](.env.example) for the configuration your test environment needs. Use local development credentials. Keep private values on the server and out of version control. The presence of a checkout screen does not establish that live payments are configured.

## Quick check

Using local test data, open an item, add it to the cart, change its quantity and check the displayed subtotal. Remove it and verify the empty cart. Stop before placing a real order.

## Run locally

Install Node.js and npm, then run the following commands in a terminal.

```sh
git clone https://github.com/valasanikhil99/Thrift.co.git
cd Thrift.co
npm ci
npm run dev
```

Open the local URL printed in your terminal. Run `npm run build` to build the frontend and `npm run preview` to inspect the build.

Run `npm run lint` for a TypeScript check.

The original AI Studio setup references `GEMINI_API_KEY` in `.env.local`. For AI features, check how the app loads configuration before using a key. Never expose a private key in a client bundle.

## Contributing

See the [contribution guide](CONTRIBUTING.md) for checks and reporting guidelines.
