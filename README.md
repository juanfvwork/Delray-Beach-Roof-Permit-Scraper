# Property Permits Scraper

This is a Playwright automation script that searches for property permits on the City of Delray Beach, FL website and extracts roofing permit information.

## Features

- Automated browser automation using Playwright
- Searches for properties by address
- Navigates to the Permits tab
- Sorts permits by issue date (newest first)
- Identifies and extracts roofing permits
- Simple and beginner-friendly code

## Installation

1. Make sure you have Node.js installed (version 14 or higher)
2. Install dependencies:

```bash
npm install
```

## Usage

To run the script:

```bash
npm start
```

Or directly with Node:

```bash
node scraper.js
```

The script will:
1. Open a browser window
2. Navigate to the property search website
3. Search for the address: "227 NE 7th Ave"
4. Find and click the property
5. Navigate to the Permits tab
6. Sort permits by Issue Date in Descending order
7. Loop through permits looking for roofing-related permits
8. Extract and display the first roofing permit found

## Output

The script will output one of the following:
- The roofing permit details (description and issue date) if found
- "No recent roofing permits found" if no roofing permits exist

## Customization

To search for a different address, edit the `address` variable in `scraper.js`:

```javascript
const address = '227 NE 7th Ave'; // Change this to your address
```

## Requirements

- Node.js 14+
- Playwright 1.40.0+
- Chromium browser (installed automatically with Playwright)

## Notes

- The script runs in non-headless mode by default (shows the browser window)
- Various timeouts are set to allow for page loading
- The script handles common UI patterns for search, dropdowns, and tables
