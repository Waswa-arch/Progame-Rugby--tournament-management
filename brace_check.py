from pathlib import Path
text = Path('src/App.jsx').read_text(encoding='utf-8')
stack=[]
line=1
col=0
in_single=False
in_double=False
in_template=False
in_comment=False
in_block_comment=False
escape=False
i=0
n=len(text)
while i<n:
    ch = text[i]
    if ch=='\n':
        line += 1
        col = 0
        escape = False
        i += 1
        continue
    col += 1
    if in_comment:
        if ch=='\n': in_comment=False
        i += 1
        continue
    if in_block_comment:
        if ch=='*' and i+1<n and text[i+1]=='/':
            in_block_comment=False
            i += 2
            col += 1
            continue
        i += 1
        continue
    if escape:
        escape = False
        i += 1
        continue
    if ch=='\\':
        escape=True
        i += 1
        continue
    if in_single:
        if ch=="'": in_single=False
        i += 1
        continue
    if in_double:
        if ch=='"': in_double=False
        i += 1
        continue
    if in_template:
        if ch=='`':
            in_template=False
            i += 1
            continue
        if ch=='$' and i+1<n and text[i+1]=='{':
            stack.append(('${', line, col))
            i += 2
            col += 1
            continue
        i += 1
        continue
    if ch=="'":
        in_single=True
        i += 1
        continue
    if ch=='"':
        in_double=True
        i += 1
        continue
    if ch=='`':
        in_template=True
        i += 1
        continue
    if ch=='/' and i+1<n and text[i+1]=='/':
        in_comment=True
        i += 2
        col += 1
        continue
    if ch=='/' and i+1<n and text[i+1]=='*':
        in_block_comment=True
        i += 2
        col += 1
        continue
    if ch in '({[':
        stack.append((ch, line, col))
        i += 1
        continue
    if ch in ')}]':
        if not stack:
            print('unmatched close', ch, line, col)
            break
        top, tl, tc = stack[-1]
        pairs={')':'(', '}':'{', ']':'['}
        if not ((pairs[ch] == top) or (top=='${' and ch=='}')):
            print('mismatch', top, 'vs', ch, 'at', line, col)
            break
        stack.pop()
        i += 1
        continue
    i += 1
if stack:
    print('unmatched stack size', len(stack), stack[-5:])
else:
    print('balanced')
