from cairosvg import svg2png

svg_code = '''<svg viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg" width="24" height="24" aria-hidden="true">
        <rect width="36" height="36" rx="8" fill="currentColor" opacity="0.1"></rect>
        <path d="M8 8h8c5.5 0 10 4.5 10 10s-4.5 10-10 10H8V8z" stroke="currentColor" stroke-width="2" fill="none"></path>
        <path d="M22 8h6M22 18h6M22 28h6" stroke="currentColor" stroke-width="2" stroke-linecap="round"></path>
      </svg>'''

svg2png(bytestring=svg_code.encode('utf-8'), write_to='bruker_ikon.png', scale=10)  # Skaler for høyere oppløsning