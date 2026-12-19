# Contributing to THRIFT.CO

Use the [local setup](README.md#run-locally) and reproduce the issue with fictional data. For a substantial change, describe the use case in an issue first.

## Check the change

Use a local test item priced at ₹500. Check that two units give a ₹1,000 subtotal before discounts and fees. Remove both units and check the empty state. Do not submit a live order.

Run `npm run build` and record the result. Run `npm run lint` as well.

## Send a focused pull request

Describe what changed, link the issue if one exists and list the checks you ran. For interface changes include a screenshot using sample data. Flag any untested paths.

Keep security concerns and personal data out of public issues. Use private vulnerability reporting if enabled. Never include credentials, private records or real user screenshots.
