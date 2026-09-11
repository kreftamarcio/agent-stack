import os, time, threading
os.environ['DISPLAY'] = ':0'
from Xlib import X, display, XK, Xatom
from Xlib.ext import xtest
from Xlib.protocol import event
from PIL import ImageGrab

TARGET_TEXT = """https://search.clickup-prod.com/connect/mcp
https://search.clickup-sg.com/connect/mcp
https://search.clickup-prod.com/connect/mcp/redirect
https://search.clickup-sg.com/connect/mcp/redirect
https://app.clickup.com/api/v2/oauth/callback"""

d = display.Display(':0')

def run_clipboard_server(stop_event):
    disp = display.Display(':0')
    root = disp.screen().root
    w = root.create_window(0, 0, 1, 1, 0, X.CopyFromParent)
    clip_atom = disp.intern_atom('CLIPBOARD')
    utf8_atom = disp.intern_atom('UTF8_STRING')
    targets_atom = disp.intern_atom('TARGETS')
    
    w.set_selection_owner(clip_atom, X.CurrentTime)
    disp.sync()
    
    while not stop_event.is_set():
        if disp.pending_events() > 0:
            ev = disp.next_event()
            if ev.type == X.SelectionRequest:
                target = ev.target
                prop = ev.property if ev.property != X.NONE else target
                
                if target == targets_atom:
                    ev.requestor.change_property(prop, Xatom.ATOM, 32, [targets_atom, utf8_atom, Xatom.STRING])
                    notify = event.SelectionNotify(time=ev.time, requestor=ev.requestor,
                                                   selection=ev.selection, target=target, property=prop)
                elif target in (utf8_atom, Xatom.STRING):
                    ev.requestor.change_property(prop, target, 8, TARGET_TEXT.encode('utf-8'))
                    notify = event.SelectionNotify(time=ev.time, requestor=ev.requestor,
                                                   selection=ev.selection, target=target, property=prop)
                else:
                    notify = event.SelectionNotify(time=ev.time, requestor=ev.requestor,
                                                   selection=ev.selection, target=target, property=X.NONE)
                ev.requestor.send_event(notify)
                disp.sync()
        else:
            time.sleep(0.02)

stop_ev = threading.Event()
clip_thread = threading.Thread(target=run_clipboard_server, args=(stop_ev,), daemon=True)
clip_thread.start()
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

# Focus Firefox
os.system('wmctrl -i -a 0x04e00004')
time.sleep(0.3)

# Close any open menu
send_key('Escape')
time.sleep(0.2)

# Scroll to top
send_key('Home')
time.sleep(0.5)

# Click inside textarea at x=300, y=315
click(300, 315)
time.sleep(0.2)

# Select all
send_combo('Control_L', 'a')
time.sleep(0.2)

# Paste from clipboard
send_combo('Control_L', 'v')
time.sleep(0.5)

# Take screenshot to verify textarea has the URLs
im1 = ImageGrab.grab()
im1.save('/home/marcio/.gemini/antigravity-ide/brain/afc387fb-f263-4090-822a-2312bc0c52bb/step1_pasted.png')
print('Pasted and saved step1_pasted.png')

# Scroll to bottom
send_key('End')
time.sleep(0.5)

im2 = ImageGrab.grab()
im2.save('/home/marcio/.gemini/antigravity-ide/brain/afc387fb-f263-4090-822a-2312bc0c52bb/step2_bottom.png')
print('Scrolled to bottom, saved step2_bottom.png')

stop_ev.set()
