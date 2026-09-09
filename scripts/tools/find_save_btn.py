import os, time
os.environ['DISPLAY'] = ':0'
from Xlib import X, display, XK
from Xlib.ext import xtest
from Xlib.protocol import event
from PIL import ImageGrab

d = display.Display(':0')

def click(x, y):
    xtest.fake_input(d, X.MotionNotify, x=x, y=y)
    xtest.fake_input(d, X.ButtonPress, 1)
    xtest.fake_input(d, X.ButtonRelease, 1)
    d.sync()

def send_key(name):
    code = d.keysym_to_keycode(XK.string_to_keysym(name))
    xtest.fake_input(d, X.KeyPress, code)
    xtest.fake_input(d, X.KeyRelease, code)
    d.sync()

# Raise and activate window
root = d.screen().root
win_id = 0x04e00004
w = d.create_resource_object('window', win_id)
net_active_win = d.intern_atom('_NET_ACTIVE_WINDOW')
cm = event.ClientMessage(
    window=w,
    client_type=net_active_win,
    data=(32, [2, X.CurrentTime, 0, 0, 0])
)
root.send_event(cm, event_mask=X.SubstructureRedirectMask | X.SubstructureNotifyMask)
w.configure(stack_mode=X.Above)
d.sync()
time.sleep(0.3)

# Dismiss notification
send_key('Escape')
time.sleep(0.2)

# Scroll to bottom
send_key('End')
time.sleep(0.5)

im = ImageGrab.grab()
im.save('/home/marcio/.gemini/antigravity-ide/brain/afc387fb-f263-4090-822a-2312bc0c52bb/scroll_save_btn.png')
print('Scrolled to bottom, screenshot saved')
