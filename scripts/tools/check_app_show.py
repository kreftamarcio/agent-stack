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

def send_combo(mod, name):
    mod_code = d.keysym_to_keycode(XK.string_to_keysym(mod))
    key_code = d.keysym_to_keycode(XK.string_to_keysym(name))
    xtest.fake_input(d, X.KeyPress, mod_code)
    xtest.fake_input(d, X.KeyPress, key_code)
    xtest.fake_input(d, X.KeyRelease, key_code)
    xtest.fake_input(d, X.KeyRelease, mod_code)
    d.sync()

w_ff = d.create_resource_object('window', 0x04e00004)
d.set_input_focus(w_ff, X.RevertToParent, X.CurrentTime)
w_ff.configure(stack_mode=X.Above)
d.sync()
time.sleep(0.3)

# Focus URL bar and navigate to https://gitlab.com/oauth/applications/5352532
send_combo('Control_L', 'l')
time.sleep(0.2)

url = 'https://gitlab.com/oauth/applications/5352532'
for ch in url:
    if ch == ':':
        send_combo('Shift_L', 'colon')
    elif ch == '/':
        send_key('slash')
    elif ch == '.':
        send_key('period')
    elif ch == '-':
        send_key('minus')
    elif ch == '_':
        send_combo('Shift_L', 'underscore')
    else:
        send_key(ch)
    time.sleep(0.005)

send_key('Return')
d.sync()
time.sleep(2.5)

im = ImageGrab.grab()
im.save('/home/marcio/.gemini/antigravity-ide/brain/afc387fb-f263-4090-822a-2312bc0c52bb/app_show_live.png')
print('Captured app_show_live.png')
