import os, time, threading
os.environ['DISPLAY'] = ':0'
from Xlib import X, display, XK, Xatom
from Xlib.ext import xtest
from Xlib.protocol import event
from PIL import ImageGrab

TARGET_TEXT = """https://search.clickup-prod.com/connect/mcp
https://search.clickup-prod.com/connect/mcp/redirect
https://search.clickup-sg.com/connect/mcp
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

# Ensure focus
w_ff = d.create_resource_object('window', 0x04e00004)
d.set_input_focus(w_ff, X.RevertToParent, X.CurrentTime)
w_ff.configure(stack_mode=X.Above)
d.sync()
time.sleep(0.2)

# Click inside textarea at (300, 415)
click(300, 415)
time.sleep(0.2)

# Select all
send_combo('Control_L', 'a')
time.sleep(0.1)

# Paste
send_combo('Control_L', 'v')
time.sleep(0.3)

# Click title area at (300, 250) to defocus textarea
click(300, 250)
time.sleep(0.2)

# Scroll down
send_key('Page_Down')
time.sleep(0.3)
send_key('Page_Down')
time.sleep(0.3)

im_bottom = ImageGrab.grab()
im_bottom.save('/home/marcio/.gemini/antigravity-ide/brain/afc387fb-f263-4090-822a-2312bc0c52bb/ready_to_save.png')
print('Captured ready_to_save.png')

# Click 'Salvar aplicativo' at (250, 930)
click(250, 930)
time.sleep(2.5)

im_saved = ImageGrab.grab()
im_saved.save('/home/marcio/.gemini/antigravity-ide/brain/afc387fb-f263-4090-822a-2312bc0c52bb/app_saved_result.png')
print('Clicked save, captured app_saved_result.png')

stop_ev.set()
