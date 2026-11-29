import asyncio
import re
from playwright import async_api
from playwright.async_api import expect

async def run_test():
    pw = None
    browser = None
    context = None

    try:
        # Start a Playwright session in asynchronous mode
        pw = await async_api.async_playwright().start()

        # Launch a Chromium browser in headless mode with custom arguments
        browser = await pw.chromium.launch(
            headless=True,
            args=[
                "--window-size=1280,720",
                "--disable-dev-shm-usage",
                "--ipc=host",
                "--single-process"
            ],
        )

        # Create a new browser context (like an incognito window)
        context = await browser.new_context()
        # Wider default timeout to match the agent's DOM-stability budget;
        # auto-waiting Playwright APIs (expect, locator.wait_for) inherit this.
        context.set_default_timeout(15000)

        # Open a new page in the browser context
        page = await context.new_page()

        # Interact with the page elements to simulate user flow
        # -> navigate
        await page.goto("http://localhost:3000")
        try:
            await page.wait_for_load_state("domcontentloaded", timeout=5000)
        except Exception:
            pass
        
        # -> Open the “Work” section and check that the portfolio project grid is visible.
        # Navigate to Work section link
        elem = page.get_by_role("link", name="Navigate to Work section")
        await elem.click(timeout=10000)
        
        # -> Open “All case studies” and verify the public portfolio page displays project cards.
        # All case studies link
        elem = page.get_by_role("link", name="All case studies")
        await elem.click(timeout=10000)
        
        # -> Scroll down to the portfolio project cards and confirm the project grid and portfolio content are visible.
        await page.mouse.wheel(0, 300)
        
        # -> Scroll to the portfolio project cards and confirm they are visibly displayed.
        await page.mouse.wheel(0, 300)
        
        # --> Assertions to verify final state
        
        # --> Project cards should be visibly displayed on the public portfolio page.
        await page.get_by_role("link", name="View case study: Verdant").nth(0).scroll_into_view_if_needed()
        # Assert-outcome: not verified — the export-time check could not be evaluated
        # Assert: Expected the Verdant Skincare project card to be visibly displayed.
        await expect(page.get_by_role("link", name="View case study: Verdant").nth(0)).to_be_visible(timeout=15000), "Expected the Verdant Skincare project card to be visibly displayed."
        
        # --> Portfolio project content should be visible on the page.
        await page.get_by_role("link", name="View case study: Nimbus").nth(0).scroll_into_view_if_needed()
        # Assert-outcome: not verified — the export-time check could not be evaluated
        # Assert: Expected the Nimbus Financial portfolio content to be visibly displayed.
        await expect(page.get_by_role("link", name="View case study: Nimbus").nth(0)).to_be_visible(timeout=15000), "Expected the Nimbus Financial portfolio content to be visibly displayed."
        await asyncio.sleep(5)

    finally:
        if context:
            await context.close()
        if browser:
            await browser.close()
        if pw:
            await pw.stop()

asyncio.run(run_test())
    