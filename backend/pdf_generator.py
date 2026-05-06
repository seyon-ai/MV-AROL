from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.units import mm
from reportlab.lib import colors
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, HRFlowable, Table, TableStyle
from reportlab.lib.enums import TA_LEFT, TA_CENTER, TA_RIGHT, TA_JUSTIFY
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
import io
import re
from html.parser import HTMLParser


def hex_to_rgb(hex_color):
    """Convert hex color to ReportLab Color"""
    hex_color = hex_color.lstrip("#")
    if len(hex_color) == 3:
        hex_color = "".join([c * 2 for c in hex_color])
    r, g, b = tuple(int(hex_color[i:i+2], 16) / 255.0 for i in (0, 2, 4))
    return colors.Color(r, g, b)


def html_to_text(html_content):
    """Parse TipTap HTML output into structured blocks"""
    blocks = []

    # Split by block-level tags
    # Handle headings
    h1_pattern = re.compile(r'<h1[^>]*>(.*?)</h1>', re.DOTALL | re.IGNORECASE)
    h2_pattern = re.compile(r'<h2[^>]*>(.*?)</h2>', re.DOTALL | re.IGNORECASE)
    h3_pattern = re.compile(r'<h3[^>]*>(.*?)</h3>', re.DOTALL | re.IGNORECASE)
    p_pattern = re.compile(r'<p[^>]*>(.*?)</p>', re.DOTALL | re.IGNORECASE)
    ul_pattern = re.compile(r'<ul[^>]*>(.*?)</ul>', re.DOTALL | re.IGNORECASE)
    ol_pattern = re.compile(r'<ol[^>]*>(.*?)</ol>', re.DOTALL | re.IGNORECASE)
    li_pattern = re.compile(r'<li[^>]*>(.*?)</li>', re.DOTALL | re.IGNORECASE)
    blockquote_pattern = re.compile(r'<blockquote[^>]*>(.*?)</blockquote>', re.DOTALL | re.IGNORECASE)
    hr_pattern = re.compile(r'<hr[^>]*/>', re.IGNORECASE)
    code_pattern = re.compile(r'<pre[^>]*><code[^>]*>(.*?)</code></pre>', re.DOTALL | re.IGNORECASE)

    def clean_inline(text):
        """Remove inline HTML tags but keep bold/italic markers"""
        text = re.sub(r'<strong[^>]*>(.*?)</strong>', r'<b>\1</b>', text, flags=re.DOTALL | re.IGNORECASE)
        text = re.sub(r'<em[^>]*>(.*?)</em>', r'<i>\1</i>', text, flags=re.DOTALL | re.IGNORECASE)
        text = re.sub(r'<u[^>]*>(.*?)</u>', r'<u>\1</u>', text, flags=re.DOTALL | re.IGNORECASE)
        text = re.sub(r'<[^>]+>', '', text)
        text = text.replace('&nbsp;', ' ').replace('&amp;', '&').replace('&lt;', '<').replace('&gt;', '>').replace('&quot;', '"')
        return text.strip()

    # Process in order of appearance
    remaining = html_content
    pos = 0
    tag_order = []

    for m in re.finditer(r'<(h[1-3]|p|ul|ol|blockquote|pre|hr)[^>]*>', remaining, re.IGNORECASE):
        tag_order.append((m.start(), m.group(1).lower(), m))

    # Use a simpler approach - process each pattern
    processed_html = html_content

    # Extract all blocks with their positions
    all_blocks = []

    for m in h1_pattern.finditer(html_content):
        all_blocks.append((m.start(), 'h1', clean_inline(m.group(1))))
    for m in h2_pattern.finditer(html_content):
        all_blocks.append((m.start(), 'h2', clean_inline(m.group(1))))
    for m in h3_pattern.finditer(html_content):
        all_blocks.append((m.start(), 'h3', clean_inline(m.group(1))))
    for m in p_pattern.finditer(html_content):
        text = clean_inline(m.group(1))
        if text:
            all_blocks.append((m.start(), 'p', text))
    for m in blockquote_pattern.finditer(html_content):
        all_blocks.append((m.start(), 'blockquote', clean_inline(m.group(1))))
    for m in code_pattern.finditer(html_content):
        code_text = re.sub(r'<[^>]+>', '', m.group(1))
        all_blocks.append((m.start(), 'code', code_text))
    for m in hr_pattern.finditer(html_content):
        all_blocks.append((m.start(), 'hr', ''))
    for m in ul_pattern.finditer(html_content):
        items = li_pattern.findall(m.group(1))
        for item in items:
            all_blocks.append((m.start(), 'li_bullet', clean_inline(item)))
    for m in ol_pattern.finditer(html_content):
        items = li_pattern.findall(m.group(1))
        for i, item in enumerate(items):
            all_blocks.append((m.start() + i * 0.001, 'li_ordered', (i + 1, clean_inline(item))))

    all_blocks.sort(key=lambda x: x[0])
    return [(btype, btext) for _, btype, btext in all_blocks]


def generate_pdf(html_content, theme, title):
    """Generate a styled PDF from HTML content and theme config"""

    # Theme defaults
    bg_color = hex_to_rgb(theme.get("backgroundColor", "#ffffff"))
    text_color = hex_to_rgb(theme.get("textColor", "#111111"))
    accent_color = hex_to_rgb(theme.get("accentColor", "#c9a84c"))
    heading_color = hex_to_rgb(theme.get("headingColor", "#000000"))
    font_family = theme.get("fontFamily", "Helvetica")
    font_size = int(theme.get("fontSize", 11))
    page_margin = int(theme.get("pageMargin", 20))
    text_align = theme.get("textAlign", "left")

    align_map = {
        "left": TA_LEFT,
        "center": TA_CENTER,
        "right": TA_RIGHT,
        "justify": TA_JUSTIFY
    }
    alignment = align_map.get(text_align, TA_LEFT)

    # Map font family
    font_map = {
        "serif": "Times-Roman",
        "sans": "Helvetica",
        "mono": "Courier",
        "Helvetica": "Helvetica",
        "Times-Roman": "Times-Roman",
        "Courier": "Courier"
    }
    base_font = font_map.get(font_family, "Helvetica")
    bold_font = base_font + "-Bold" if base_font in ["Helvetica", "Times-Roman", "Courier"] else base_font

    buffer = io.BytesIO()

    # Page background using canvas override
    class BackgroundDocTemplate(SimpleDocTemplate):
        def __init__(self, *args, bg=None, **kwargs):
            super().__init__(*args, **kwargs)
            self.bg_color = bg

        def handle_pageBegin(self):
            super().handle_pageBegin()
            if self.bg_color:
                self.canv.saveState()
                self.canv.setFillColor(self.bg_color)
                self.canv.rect(0, 0, A4[0], A4[1], fill=1, stroke=0)
                self.canv.restoreState()

    doc = BackgroundDocTemplate(
        buffer,
        pagesize=A4,
        leftMargin=page_margin * mm,
        rightMargin=page_margin * mm,
        topMargin=page_margin * mm,
        bottomMargin=page_margin * mm,
        bg=bg_color
    )

    # Styles
    normal_style = ParagraphStyle(
        "Normal",
        fontName=base_font,
        fontSize=font_size,
        textColor=text_color,
        leading=font_size * 1.5,
        alignment=alignment,
        spaceAfter=6
    )

    h1_style = ParagraphStyle(
        "H1",
        fontName=bold_font,
        fontSize=font_size + 14,
        textColor=heading_color,
        leading=(font_size + 14) * 1.3,
        alignment=alignment,
        spaceAfter=10,
        spaceBefore=14
    )

    h2_style = ParagraphStyle(
        "H2",
        fontName=bold_font,
        fontSize=font_size + 8,
        textColor=heading_color,
        leading=(font_size + 8) * 1.3,
        alignment=alignment,
        spaceAfter=8,
        spaceBefore=10
    )

    h3_style = ParagraphStyle(
        "H3",
        fontName=bold_font,
        fontSize=font_size + 4,
        textColor=heading_color,
        leading=(font_size + 4) * 1.3,
        alignment=alignment,
        spaceAfter=6,
        spaceBefore=8
    )

    quote_style = ParagraphStyle(
        "Quote",
        fontName=base_font,
        fontSize=font_size,
        textColor=accent_color,
        leading=font_size * 1.6,
        alignment=TA_LEFT,
        leftIndent=20,
        rightIndent=20,
        spaceAfter=8,
        spaceBefore=8
    )

    code_style = ParagraphStyle(
        "Code",
        fontName="Courier",
        fontSize=font_size - 1,
        textColor=text_color,
        leading=(font_size - 1) * 1.5,
        leftIndent=10,
        spaceAfter=8,
        backColor=colors.Color(0.95, 0.95, 0.95)
    )

    bullet_style = ParagraphStyle(
        "Bullet",
        fontName=base_font,
        fontSize=font_size,
        textColor=text_color,
        leading=font_size * 1.5,
        leftIndent=20,
        spaceAfter=4,
        bulletIndent=10
    )

    # Build story
    story = []

    # Title
    title_style = ParagraphStyle(
        "DocTitle",
        fontName=bold_font,
        fontSize=font_size + 18,
        textColor=accent_color,
        leading=(font_size + 18) * 1.2,
        alignment=TA_CENTER,
        spaceAfter=16,
        spaceBefore=8
    )
    story.append(Paragraph(title, title_style))
    story.append(HRFlowable(width="100%", thickness=2, color=accent_color, spaceAfter=16))

    # Parse and add content blocks
    blocks = html_to_text(html_content)

    ordered_counter = 1
    for btype, btext in blocks:
        if btype == 'h1':
            story.append(Paragraph(btext, h1_style))
        elif btype == 'h2':
            story.append(Paragraph(btext, h2_style))
        elif btype == 'h3':
            story.append(Paragraph(btext, h3_style))
        elif btype == 'p':
            story.append(Paragraph(btext, normal_style))
        elif btype == 'blockquote':
            story.append(Paragraph(f'"{btext}"', quote_style))
        elif btype == 'code':
            story.append(Paragraph(btext.replace('\n', '<br/>'), code_style))
        elif btype == 'hr':
            story.append(HRFlowable(width="100%", thickness=1, color=accent_color, spaceAfter=8, spaceBefore=8))
        elif btype == 'li_bullet':
            story.append(Paragraph(f'• {btext}', bullet_style))
        elif btype == 'li_ordered':
            num, text = btext
            story.append(Paragraph(f'{num}. {text}', bullet_style))
        story.append(Spacer(1, 2))

    doc.build(story)
    buffer.seek(0)
    return buffer
