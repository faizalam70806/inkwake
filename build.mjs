import fs from 'node:fs'
let read=f=>fs.readFileSync(f,'utf8'), font=f=>fs.readFileSync('vendor/'+f).toString('base64')
let html=read('src/page.html').replace('STYLE',()=>read('src/style.css').replace('@SERIF',font('Serif.ttf')).replace('@SANS',font('Gabarito.woff2')))
let js=['core','land','flight','paint','encounters','game','modes','sound','ui','main'].map(k=>fs.existsSync('src/'+k+'.js')?read('src/'+k+'.js'):'').join('\n')
fs.writeFileSync('index.html',html.replace('SCRIPT',()=>'<script>'+read('vendor/three.r128.min.js')+'</script>\n<script>\n"use strict";\n'+js+'\n</script>\n<!--'+read('vendor/NOTICE.txt')+read('vendor/serif-license.txt')+'-->'))
