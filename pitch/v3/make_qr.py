import json,sys,qrcode
def mat(u):
    q=qrcode.QRCode(error_correction=qrcode.constants.ERROR_CORRECT_M,border=0);q.add_data(u);q.make(fit=True)
    return [''.join('1' if c else '0' for c in r) for r in q.get_matrix()]
json.dump({"site":mat(sys.argv[1]),"li":mat("https://www.linkedin.com/in/qurban-recebov/"),"url":sys.argv[1]},open(sys.argv[2],'w'))
print("qr",sys.argv[1])
