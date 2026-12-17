import cairocffi as cairo, math, sys

def grad(S):
    g = cairo.LinearGradient(0, 0, S, S)
    g.add_color_stop_rgb(0, 1, 0x6B/255, 0x3D/255)
    g.add_color_stop_rgb(1, 0x3D/255, 0xD6/255, 0xC4/255)
    return g

def rounded_square(c, S):
    r = S*0.225
    c.new_sub_path(); c.arc(S-r, r, r, -math.pi/2, 0); c.arc(S-r, S-r, r, 0, math.pi/2); c.arc(r, S-r, r, math.pi/2, math.pi); c.arc(r, r, r, math.pi, 1.5*math.pi); c.close_path()

def draw_mark(c, S, k=1.0, cut=None):
    """White M whose middle point drops into a round play button; the triangle is cut out with `cut` (a cairo source)."""
    cx = S/2
    w = S*0.125*k                       # stroke width
    x0, x1 = cx - S*0.255*k, cx + S*0.255*k
    yt, yb = S/2 - S*0.20*k, S/2 + S*0.24*k
    R = S*0.135*k                       # play button radius
    by = S/2 + S*0.105*k                # play button centre
    c.set_source_rgb(1, 1, 1)
    c.set_line_width(w); c.set_line_cap(cairo.LINE_CAP_ROUND); c.set_line_join(cairo.LINE_JOIN_ROUND)
    c.move_to(x0, yb); c.line_to(x0, yt); c.line_to(cx, by); c.line_to(x1, yt); c.line_to(x1, yb); c.stroke()
    c.arc(cx, by, R, 0, 2*math.pi); c.fill()
    # play triangle, optically centred in the disc, with softly rounded corners
    p = R*0.58
    pts = [(cx - p*0.42, by - p*0.78), (cx + p*0.92, by), (cx - p*0.42, by + p*0.78)]
    c.set_source(cut)
    c.set_line_width(R*0.12); c.set_line_join(cairo.LINE_JOIN_ROUND)
    c.move_to(*pts[0]); c.line_to(*pts[1]); c.line_to(*pts[2]); c.close_path()
    c.fill_preserve(); c.stroke()

def icon(size, path, pad=0.0, bg=True, rounded=True, cut_color=None):
    s = cairo.ImageSurface(cairo.FORMAT_ARGB32, size, size); c = cairo.Context(s)
    g = grad(size)
    if bg:
        if rounded: rounded_square(c, size)
        else: c.rectangle(0, 0, size, size)
        c.set_source(g); c.fill()
    draw_mark(c, size, 1 - 2*pad, cut=cut_color or g)
    s.write_to_png(path)

if __name__ == '__main__':
    out = sys.argv[1]
    icon(1024, out + '/icon-1024.png', rounded=False)
    icon(512, out + '/icon-512.png')
    icon(192, out + '/icon-192.png')
    icon(512, out + '/icon-maskable-512.png', pad=0.1, rounded=False)
    icon(180, out + '/apple-touch-icon.png', rounded=False)
    icon(64, out + '/favicon-64.png')
