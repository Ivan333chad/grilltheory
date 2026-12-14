# Grill Theory — Logic Tests

Zero-dependency browser tests for the pricing engine, burger constructor, cart and persistence.

## Run

Open `tests.html` in the workspace preview (it loads the shared modules from the project root), or serve the project and open `/tests/index.html`.

The runner prints a pass/fail summary and exposes the complete report on `window.__TEST_RESULTS__`.

## Coverage

- menu data integrity (unique ids, local images, valid base ingredients, required extras)
- constructor pricing, clamping, immutability and per-product patty pricing
- base ingredient removal and composition reporting
- cart merge rules for identical and different configurations
- quantity changes, removals, empty state
- serialization, restoration and tamper-resistant price recalculation
- formatting and WhatsApp order message generation
