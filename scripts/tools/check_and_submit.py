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

# Ensure Firefox focus
w_ff = d.create_resource_object('window', 0x04e00004)
d.set_input_focus(w_ff, X.RevertToParent, X.CurrentTime)
w_ff.configure(stack_mode=X.Above)
d.sync()
time.sleep(0.2)

# Click blank area and scroll Home
click(800, 300)
time.sleep(0.2)
send_key('Home')
time.sleep(0.5)

im_top = ImageGrab.grab()
im_top.save('/home/marcio/.gemini/antigravity-ide/brain/afc387fb-f263-4090-822a-2312bc0c52bb/top_check.png')
print('Top screenshot saved')

# Click Confidencial checkbox at (205, 488) to re-check it
click(205, 488)
time.sleep(0.3)

# Click blank area and scroll End
click(800, 300)
time.sleep(0.2)
send_key('End')
time.sleep(0.5)

# Click 'Salvar o aplicativo' at (255, 933)
click(255, 933)
time.sleep(3.0)

im_result = ImageGrab.grab()
im_result.save('/home/marcio/.gemini/antigravity-ide/brain/afc387fb-f263-4090-822a-2312bc0c52bb/saved_final.png')
print('Saved final screenshot')
