Option Explicit
Dim args, docx, pdf, word, doc
Set args = WScript.Arguments
docx = args.Item(0)
pdf = args.Item(1)
Set word = CreateObject("Word.Application")
word.Visible = False
Set doc = word.Documents.Open(docx)
doc.ExportAsFixedFormat pdf, 17
doc.Close False
word.Quit
WScript.Echo pdf
