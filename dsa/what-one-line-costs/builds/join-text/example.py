pieces = ["ten letter"] * 100

copied = 0
text = ""
for piece in pieces:
    text += piece
    copied += len(text)
print(f"Bit by bit: {copied} letters copied")

joined = "".join(pieces)
print(f"Joined once: {len(joined)} letters copied")
print(f"Same text: {str(text == joined).lower()}")
