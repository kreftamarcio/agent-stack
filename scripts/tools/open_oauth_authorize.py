import os, time, subprocess
os.environ['DISPLAY'] = ':0'
from Xlib import X, display, XK
from Xlib.ext import xtest
from PIL import ImageGrab

subprocess.run(['wmctrl', '-i', '-a', '0x04e00004'])
time.sleep(0.5)

d = display.Display(':0')
w_ff = d.create_resource_object('window', 0x04e00004)
d.set_input_focus(w_ff, X.RevertToParent, X.CurrentTime)
w_ff.configure(stack_mode=X.Above)
d.sync()
time.sleep(0.3)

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

# Focus address bar in Firefox
send_combo('Control_L', 't')
time.sleep(0.5)

url = 'https://gitlab.com/oauth/authorize?client_id=cf03c8d4c36e76dd0f2b5bd996709acbabf6cd137660deafcd341b60ec409ad4&redirect_uri=https%3A%2F%2Fapp.clickup.com%2Fapi%2Fv2%2Foauth%2Fcallback&response_type=code&scope=api'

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
    elif ch == '?':
        send_combo('Shift_L', 'question')
    elif ch == '=':
        send_key('equal')
    elif ch == '&':
        send_combo('Shift_L', 'ampersand')
    elif ch == '%':
        send_combo('Shift_L', 'percent')
    else:
        send_key(ch)
    time.sleep(0.003)

send_key('Return')
d.sync()
time.sleep(3.5)

im = ImageGrab.grab()
im.save('/home/marcio/.gemini/antigravity-ide/brain/afc387fb-f263-4090-822a-2312bc0c52bb/oauth_authorize_screen.png')
print('OAuth authorize page loaded and captured!')
