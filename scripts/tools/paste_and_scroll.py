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
            time.sleep(0.01)

stop_ev = threading.Event()
clip_thread = threading.Thread(target=run_clipboard_server, args=(stop_ev,), daemon=True)
clip_thread.start()
time.sleep(0.2)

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

# Click inside textarea at (300, 415)
click(300, 415)
time.sleep(0.2)

# Select all and delete
send_combo('Control_L', 'a')
time.sleep(0.1)
send_key('BackSpace')
time.sleep(0.1)

# Paste clean text
send_combo('Control_L', 'v')
time.sleep(0.3)

# Click outside on blank space at (500, 200) to defocus textarea
click(500, 200)
time.sleep(0.2)

# Scroll page down using Page_Down
send_key('Page_Down')
time.sleep(0.3)
send_key('Page_Down')
time.sleep(0.3)

im = ImageGrab.grab()
im.save('/home/marcio/.gemini/antigravity-ide/brain/afc387fb-f263-4090-822a-2312bc0c52bb/page_bottom_save.png')
print('Page scrolled down, screenshot saved')

stop_ev.set()
