import os, time
os.environ['DISPLAY'] = ':0'
from Xlib import X, display, XK
from Xlib.ext import xtest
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

w_ff = d.create_resource_object('window', 0x04e00004)
d.set_input_focus(w_ff, X.RevertToParent, X.CurrentTime)
w_ff.configure(stack_mode=X.Above)
d.sync()
time.sleep(0.2)

# Click blank area at (800, 300) to ensure focus inside web page
click(800, 300)
time.sleep(0.2)

# Scroll to top
send_key('Home')
time.sleep(0.5)

im = ImageGrab.grab()
im.save('/home/marcio/.gemini/antigravity-ide/brain/afc387fb-f263-4090-822a-2312bc0c52bb/top_state.png')
print('Top state captured')
