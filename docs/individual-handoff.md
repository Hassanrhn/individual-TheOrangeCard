# Individual landing page handoff

The live Individual page supplied the consumer copy, section order, product renders, and brand artwork. The Business page supplied the navigation treatment. The three supplied images identified the square decorations to remove and the `Create a card` button to size against.

## For the designer

- **Section labels.** Keep the labels above the hero, features, onboarding, and FAQ headings as text. The white and orange square markers were removed from the markup and styles.
- **Text buttons.** The screenshot's white pill measured about 334 × 104 image pixels. Interpreted at 2×, it sets a 167 × 52 CSS px button with a fully rounded radius and 16 px medium-weight Geist type. The same geometry applies to the hero, overview, virtual-card, feature and audience actions, to Account and Get Started, and to Subscribe. Retain each surface's existing color treatment. The hamburger, carousel controls, FAQ rows, and social icons have their own shapes and interaction sizes.
- **Header.** Desktop uses the Business page's centered glass treatment with separate wordmark, section-link, and action pills. On mobile, the wordmark and hamburger sit within a single dark pill and open a dark panel directly below it. The panel uses rounded rows and an orange selected state. All navigation remains at the top throughout the page.
- **Content order.** Hero and overview, protection, virtual cards, card controls, everyday and travel use cases, onboarding and card designs, nine FAQs, then footer. The illustrations and gallery order follow the live Individual page. Geist falls back to Helvetica Neue or Arial when the font service is unavailable.

## For the front-end developer

- `individual/index.html` contains all copy, links, FAQ answers, illustration markup, and section anchors. `individual/images/` contains the local design assets. Keep those paths relative for GitHub project hosting.
- `individual/styles.css` contains the responsive section rules and shared button dimensions. Look for `--cta-height`, `--cta-min-width`, and `--header-offset` near the shared button and navigation rules. The mobile navigation and swipe galleries switch at 1023 px.
- `individual/page.js` handles the menu, active section, pinned hero, card flips, galleries, and footer status messages. The mobile menu closes on link selection, Escape, outside click, or keyboard focus moving away. Escape returns focus to the toggle. Navigation uses the Individual page's anchors and its existing app destination.
- The hero uses CSS sticky positioning and a scroll-driven overlay on the desert photograph. Reduced motion lays out the hero and overview in ordinary page order. Some of the live site's loading and entrance effects are simplified in this static implementation.
- Newsletter and placeholder links show status messages inline. Connect the newsletter to an approved endpoint before collecting email addresses. Blog, Career, Download, Privacy Policy, Terms & Conditions, and the social buttons need final destinations. Download showed a 404 on the live reference and now displays the same inline availability message as the other placeholders.
- All card values shown on the page are demo artwork. The hero overlay displays a masked number and the sample label.

## Review checklist

1. Open `/individual/` at desktop and phone widths. Confirm the top bar stays fixed and the phone menu expands down from the header.
2. Follow Overview, Features, How It Works, and FAQ from the header. Check that the selected row updates and the header clears the destination content.
3. Compare the CTA measurements with the reference. On narrow screens the actions can wrap to another row.
4. Test swipe, arrows, dots, and keyboard navigation on the mobile galleries. Flip the sample cards and open each FAQ row.
5. Turn on reduced motion and confirm the hero and overview remain reachable. Verify that Subscribe and placeholder links give inline feedback.
