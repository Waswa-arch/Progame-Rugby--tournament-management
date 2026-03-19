from pathlib import Path
text = Path('src/App.jsx').read_text(encoding='utf-8')
line=1
col=0
in_single=False
in_double=False
in_template=False
escape=False
in_line_comment=False
in_block_comment=False
stack=[]
for i,ch in enumerate(text):
    if ch=='\n':
        line += 1
        col = 0
        in_line_comment=False
        escape=False
        continue
    col += 1
    if in_line_comment:
        continue
    if in_block_comment:
        if ch=='*' and i+1 < len(text) and text[i+1]=='/':
            in_block_comment=False
        continue
    if escape:
        escape=False
        continue
    if ch=='\\':
        escape=True
        continue
    if in_single:
        if ch=="'": in_single=False
        continue
    if in_double:
        if ch=='"': in_double=False
        continue
    if in_template:
        if ch=='`':
            in_template=False
            continue
        if ch=='$' and i+1<len(text) and text[i+1]=='{':
            # nested expr start
            stack.append(('${', line, col))
            continue
        if ch=='{':
            stack.append(('{', line, col))
            continue
        if ch=='}':
            # pop last { or ${
            while stack and stack[-1][0] not in ['{','${']:
                stack.pop()
            if stack:
                stack.pop()
            continue
        continue
    if ch=="'":
        in_single=True
        continue
    if ch=='"':
        in_double=True
        continue
    if ch=='`':
        in_template=True
        continue
    if ch=='/' and i+1<len(text) and text[i+1]=='/':
        in_line_comment=True
        continue
    if ch=='/' and i+1<len(text) and text[i+1]=='*':
        in_block_comment=True
        continue
    if ch=='{':
        stack.append(('{', line, col))
    elif ch=='}':
        if stack:
            stack.pop()
    # no parenth tracking

print('unclosed', len(stack), stack[-5:])
