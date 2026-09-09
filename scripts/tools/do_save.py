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

w_ff = d.create_resource_object('window', 0x04e00004)
d.set_input_focus(w_ff, X.RevertToParent, X.CurrentTime)
w_ff.configure(stack_mode=X.Above)
d.sync()
time.sleep(0.5)

# Click 'Salvar o aplicativo' at (255, 933)
click(255, 933)
d.sync()
time.sleep(2.5)

im = ImageGrab.grab()
im.save('/home/marcio/.gemini/antigravity-ide/brain/afc387fb-f263-4090-822a-2312bc0c52bb/click_save_now.png')
print('Clicked save button and captured screenshot')
