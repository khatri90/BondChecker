from django.core.management.base import BaseCommand
import requests
from bs4 import BeautifulSoup
import sys
import re
from datetime import datetime
from bonds.models import Draw, WinningNumber

class Command(BaseCommand):
    help = 'Scrape prize bond results from savings.gov.pk'

    def add_arguments(self, parser):
        parser.add_argument(
            '--denomination',
            type=str,
            help='Specific denomination to scrape (100, 200, 750, 1500, 25000, 40000)',
        )
        parser.add_argument(
            '--clear',
            action='store_true',
            help='Clear existing data before scraping',
        )
        parser.add_argument(
            '--debug',
            action='store_true',
            help='Enable debug output',
        )

    def handle(self, *args, **options):
        sys.stdout.reconfigure(encoding='utf-8')
        self.debug = options.get('debug', False)

        if options.get('clear'):
            self.stdout.write(self.style.WARNING('Clearing existing data...'))
            WinningNumber.objects.all().delete()
            Draw.objects.all().delete()
            self.stdout.write(self.style.SUCCESS('Cleared all existing data.'))

        # Official savings.gov.pk denomination pages
        denominations = {
            '100': 'https://savings.gov.pk/rs-100-prize-bond-draw',
            '200': 'https://savings.gov.pk/rs-200-prize-bond-draw',
            '750': 'https://savings.gov.pk/rs-750-prize-bond-draw',
            '1500': 'https://savings.gov.pk/rs-1500-prize-bond-draw',
            '25000': 'https://savings.gov.pk/premium-prize-bond-rs-25000',
            '40000': 'https://savings.gov.pk/premium-prize-bond-rs-40000',
        }

        # Prize amounts by denomination (in PKR)
        self.prize_amounts = {
            '100': {'1st': '700,000', '2nd': '200,000', '3rd': '1,000'},
            '200': {'1st': '750,000', '2nd': '250,000', '3rd': '1,250'},
            '750': {'1st': '1,500,000', '2nd': '500,000', '3rd': '9,300'},
            '1500': {'1st': '3,000,000', '2nd': '1,000,000', '3rd': '18,500'},
            '25000': {'1st': '50,000,000', '2nd': '15,000,000', '3rd': '312,000'},
            '40000': {'1st': '80,000,000', '2nd': '30,000,000', '3rd': '500,000'},
        }

        self.headers = {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
            'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
            'Accept-Language': 'en-US,en;q=0.5',
        }

        # Filter by denomination if specified
        if options.get('denomination'):
            denom = options['denomination']
            if denom in denominations:
                denominations = {denom: denominations[denom]}
            else:
                self.stdout.write(self.style.ERROR(f'Invalid denomination: {denom}'))
                return

        total_saved = 0
        for denom, page_url in denominations.items():
            self.stdout.write(f"\n{'='*60}")
            self.stdout.write(self.style.HTTP_INFO(f"Scraping {denom} PKR Prize Bonds..."))
            self.stdout.write(f"URL: {page_url}")
            self.stdout.write(f"{'='*60}")

            try:
                # Get the page and find all .txt file links
                txt_links = self.get_txt_links(page_url)
                self.stdout.write(f"Found {len(txt_links)} text files to process.")

                for txt_url in txt_links:
                    saved = self.process_txt_file(txt_url, denom)
                    if saved:
                        total_saved += saved

            except Exception as e:
                self.stdout.write(self.style.ERROR(f"Error scraping {denom}: {e}"))
                import traceback
                if self.debug:
                    traceback.print_exc()

        self.stdout.write(self.style.SUCCESS(f'\nScraping completed! Total winning numbers saved: {total_saved}'))

    def get_txt_links(self, page_url):
        """Get all .txt file links from the denomination page"""
        links = []
        try:
            resp = requests.get(page_url, headers=self.headers, timeout=30)
            resp.raise_for_status()
            soup = BeautifulSoup(resp.content, 'html.parser')

            # Find all links ending in .txt
            for a in soup.find_all('a', href=True):
                href = a['href']
                if href.lower().endswith('.txt'):
                    # Normalize URL
                    if not href.startswith('http'):
                        href = 'https://savings.gov.pk' + href
                    if href not in links:
                        links.append(href)
                        if self.debug:
                            self.stdout.write(f"  Found: {href}")

        except Exception as e:
            self.stdout.write(self.style.WARNING(f"Error getting txt links from {page_url}: {e}"))

        return links

    def process_txt_file(self, url, denom):
        """Process a single .txt file and extract winning numbers"""
        self.stdout.write(f"\nProcessing: {url}")
        try:
            resp = requests.get(url, headers=self.headers, timeout=30)
            resp.raise_for_status()

            # Try different encodings
            try:
                content = resp.content.decode('utf-8')
            except:
                content = resp.content.decode('latin-1')

            lines = content.splitlines()
            header_text = " ".join(lines[:30])  # First 30 lines for metadata
            full_text = " ".join(lines)

            if self.debug:
                self.stdout.write(f"  Header sample: {header_text[:200]}...")

            # Extract draw metadata
            draw_no = self.extract_draw_number(header_text)
            draw_date, draw_month = self.extract_date(header_text)
            city = self.extract_city(header_text)

            if not draw_no:
                self.stdout.write(self.style.WARNING(f"  Could not find draw number"))
                return 0

            if not draw_date:
                # Try to extract date from URL
                draw_date, draw_month = self.extract_date_from_url(url)

            if not draw_date:
                self.stdout.write(self.style.WARNING(f"  Could not find draw date"))
                return 0

            self.stdout.write(f"  Draw #{draw_no} | {draw_month} | {city}")

            # Extract winning numbers
            first_prize, second_prize, third_prize = self.extract_numbers(full_text, denom)

            self.stdout.write(f"  Found: 1st({len(first_prize)}), 2nd({len(second_prize)}), 3rd({len(third_prize)})")

            # Save to database
            return self.save_to_db(draw_no, draw_date, city, draw_month, first_prize, second_prize, third_prize, denom)

        except Exception as e:
            self.stdout.write(self.style.ERROR(f"  Failed to process: {e}"))
            if self.debug:
                import traceback
                traceback.print_exc()
            return 0

    def extract_draw_number(self, text):
        """Extract draw number from text"""
        patterns = [
            r'(\d+)(?:st|nd|rd|th)\s+DRAW',
            r'Draw\s*No\.?\s*:?\s*(\d+)(?:st|nd|rd|th)?',
            r'DRAW\s*(?:NO\.?|#|:)?\s*(\d+)',
            r'Draw\s*(?:No\.?|#|:)?\s*(\d+)',
            r'BALLOTING\s*(?:NO\.?|#)?\s*(\d+)',
        ]
        for pattern in patterns:
            match = re.search(pattern, text, re.IGNORECASE)
            if match:
                return match.group(1)
        return None

    def extract_date(self, text):
        """Extract date from text"""
        # Pattern: 17.02.2025, 17-02-2025, 17/02/2025
        date_patterns = [
            (r'(\d{1,2})[.\-/](\d{1,2})[.\-/](\d{4})', 'dmy'),
            (r'(\d{1,2})\s+(January|February|March|April|May|June|July|August|September|October|November|December)[,\s]+(\d{4})', 'dMy'),
            (r'(January|February|March|April|May|June|July|August|September|October|November|December)\s+(\d{1,2})[,\s]+(\d{4})', 'Mdy'),
        ]

        for pattern, fmt in date_patterns:
            match = re.search(pattern, text, re.IGNORECASE)
            if match:
                try:
                    groups = match.groups()
                    if fmt == 'dmy':
                        day, month, year = groups
                        draw_date = datetime.strptime(f"{day}-{month}-{year}", "%d-%m-%Y").date()
                    elif fmt == 'dMy':
                        day, month_name, year = groups
                        draw_date = datetime.strptime(f"{day} {month_name} {year}", "%d %B %Y").date()
                    elif fmt == 'Mdy':
                        month_name, day, year = groups
                        draw_date = datetime.strptime(f"{month_name} {day} {year}", "%B %d %Y").date()

                    draw_month = draw_date.strftime('%B %Y')
                    return draw_date, draw_month
                except ValueError:
                    continue
        return None, ""

    def extract_date_from_url(self, url):
        """Extract date from URL pattern like /2025/02/ or /2025/11/"""
        match = re.search(r'/(\d{4})/(\d{2})/', url)
        if match:
            year, month = match.groups()
            try:
                # Assume 15th of the month as default
                draw_date = datetime.strptime(f"15-{month}-{year}", "%d-%m-%Y").date()
                draw_month = draw_date.strftime('%B %Y')
                return draw_date, draw_month
            except:
                pass
        return None, ""

    def extract_city(self, text):
        """Extract city from text"""
        # Common Pakistani cities for prize bond draws
        cities = ['RAWALPINDI', 'LAHORE', 'KARACHI', 'PESHAWAR', 'QUETTA',
                  'FAISALABAD', 'MULTAN', 'HYDERABAD', 'MUZAFFARABAD', 'SIALKOT']

        text_upper = text.upper()
        for city in cities:
            if city in text_upper:
                return city.title()

        # Try to extract from "AT CITY" or "HELD AT CITY" pattern
        match = re.search(r'(?:AT|HELD\s+AT)\s+([A-Z][A-Za-z\s]+?)(?:\s+ON|\s+DATED|\s+\d|$)', text, re.IGNORECASE)
        if match:
            return match.group(1).strip().title()

        return "Pakistan"

    def extract_numbers(self, text, denom):
        """Extract 1st, 2nd, and 3rd prize numbers from text"""
        # Find all 6-digit numbers
        all_numbers = re.findall(r'\b(\d{6})\b', text)

        # Remove duplicates while preserving order
        seen = set()
        unique_numbers = []
        for n in all_numbers:
            if n not in seen:
                seen.add(n)
                unique_numbers.append(n)

        if self.debug:
            self.stdout.write(f"  Total unique 6-digit numbers found: {len(unique_numbers)}")

        first_prize = []
        second_prize = []
        third_prize = []

        # Try to find section markers
        # Look for patterns like "First Prize", "1st Prize", "2nd Prize", etc.
        first_match = re.search(r'(?:First|1st)\s*Prize[^0-9]*(\d{6})', text, re.IGNORECASE)
        if first_match:
            first_prize = [first_match.group(1)]

        # Second prize - usually 3 numbers
        second_section = re.search(r'(?:Second|2nd)\s*Prize.*?(\d{6})[^\d]*(\d{6})?[^\d]*(\d{6})?', text, re.IGNORECASE | re.DOTALL)
        if second_section:
            second_prize = [g for g in second_section.groups() if g]

        # Third prize - everything else after identifying 1st and 2nd
        if first_prize or second_prize:
            exclude = set(first_prize + second_prize)
            third_prize = [n for n in unique_numbers if n not in exclude]

        # Fallback: positional extraction if section markers not found
        if not first_prize and len(unique_numbers) >= 1:
            first_prize = unique_numbers[:1]
        if not second_prize and len(unique_numbers) >= 4:
            second_prize = unique_numbers[1:4]
        if not third_prize and len(unique_numbers) > 4:
            exclude = set(first_prize + second_prize)
            third_prize = [n for n in unique_numbers[4:] if n not in exclude]

        return first_prize, second_prize, third_prize

    def save_to_db(self, draw_no, draw_date, city, draw_month, first, second, third, denom):
        """Save draw and winning numbers to database"""
        try:
            unique_draw_id = f"{denom}-{draw_no}"
            prize_amounts = self.prize_amounts[denom]

            draw, created = Draw.objects.update_or_create(
                number=unique_draw_id,
                defaults={
                    'date': draw_date,
                    'denomination': denom,
                    'city': city,
                    'draw_month': draw_month,
                }
            )

            if not created:
                draw.winning_numbers.all().delete()
                self.stdout.write(f"  Updated existing draw: {unique_draw_id}")
            else:
                self.stdout.write(f"  Created new draw: {unique_draw_id}")

            winning_objs = []

            for n in first:
                winning_objs.append(WinningNumber(
                    draw=draw,
                    bond_number=n,
                    prize_rank=1,
                    prize_amount=prize_amounts['1st']
                ))

            for n in second:
                winning_objs.append(WinningNumber(
                    draw=draw,
                    bond_number=n,
                    prize_rank=2,
                    prize_amount=prize_amounts['2nd']
                ))

            for n in third:
                winning_objs.append(WinningNumber(
                    draw=draw,
                    bond_number=n,
                    prize_rank=3,
                    prize_amount=prize_amounts['3rd']
                ))

            # Use ignore_conflicts to handle duplicate bond numbers in same draw
            WinningNumber.objects.bulk_create(winning_objs, ignore_conflicts=True)
            actual_count = draw.winning_numbers.count()
            self.stdout.write(self.style.SUCCESS(f"  Saved {actual_count} winning numbers"))
            return actual_count

        except Exception as e:
            self.stdout.write(self.style.ERROR(f"  DB Save Error: {e}"))
            return 0
