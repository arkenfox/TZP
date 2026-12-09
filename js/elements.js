'use strict';

// element results always in this order: width, height, x, y
/*
 it is up to the fingerprinter to ensure custom/website css doesn't influence
 measurements. TZP uses careful site css rules and revert as a PoC - more than
 enough to ensure defaults, but trying to mitigate all possible css rules is
 prohibitive. Perhaps one method could be to create and use an iframe on demand
*/

function get_domrect(METRIC) {
	// quick exits
	let hash, data = {}
	if (isGecko && '9e6f19c5' == mini(oDomRect)) {hash = 'trustworthy'}
	if (undefined !== hash) {
		// exit if trustworthy
		addBoth(15, METRIC, hash)
		return
	}

	let control = {
		bottom: 120.69999694824219,
		height: 141.41665649414062,
		left: -20.716659545898438,
		right: 120.69999694824219,
		top: -20.716659545898438,
		width: 141.41665649414062,
		x: -20.716659545898438,
		y: -20.716659545898438
	}

	// for each method per key in oDomRect we return either
	// error, trustworthy, or some FPing on the diffs
	// note: errors are already recorded
	sDetail[isScope][METRIC +'_data'] = {}
	let tmpdata = {}
	let countPass = 0
	for (const k of Object.keys(oDomRect).sort()) {
		sDetail[isScope][METRIC +'_data'][k] = oDomRect[k]
		let value =''
		if (zErr == k) {value = zErr
		} else if ('642e7ef0' == k) {value = 'trustworthy'; countPass = oDomRect[k]['methods'].length
		} else {
			// analyse noise
			let oDiffs = {}, aProps = [], max = 0
			let isNegative = false, isPositive = false
			let test = oDomRect[k]['data']
			for (const p of Object.keys(test)) {
				let diff = control[p] - test[p]
				if (diff > 0) {isPositive = true} else {isNegative = true}
				if (Math.abs(diff) > max) {max = Math.abs(diff)}
				if (0 !== diff) {
					aProps.push(p)
					if (undefined == oDiffs[diff]) {oDiffs[diff] = [p]} else {oDiffs[diff].push(p)}
				}
			}

			// there are only 3 unique non-tampered values because we use a square inset the same x/y
			// if extensions use a seed on the value, we should only get 3 diffs, except the random
				// shift could repeat: e.g. e.g. chameleon
				// 2 groups ["bottom + right", "height + left + top + width + x + y"
				// 3 groups ["bottom + right", "height + width", "left + top + x + y"]
			// otherwise the extension could shift also based on property
				// e.g. canvasblocker 6 diffs (it pairs "left + x" and "top + right")
			// I think it's almost impossible to create a fully stable metric here to reflect
				// what properties are paired/grouped, even if we base it on a bucketized diff and/or max value

			// sign: chamelon seems to always be -, CB seems to always be ±
			let sign =''
			if (isNegative && isPositive) {sign = '±'} else {
				sign = isNegative ? '-' : '+'
			}
			if (max > 0.1) {max = '> '+ sign +'0.1'
			} else {
				// note max is always positive
				var z = -Math.floor(Math.log10(max) + 1) // leading zeros
				// cap at 5: chameleon varies from 6 to 9 in a few tests
				z = z > 5 ? 5 : z
				max = '< '+ sign +'0.' +'0'.repeat(z-1) +'1'
			}
			value = {
				'properties': aProps.length == 8 ? 'all' : aProps.join(', '), // what changed
				'range': max, // by how much
			}
			// add diffs to data
			sDetail[isScope][METRIC +'_data'][k] = {
				'diffs': oDiffs,
				'data': oDomRect[k].data,
				'methods': oDomRect[k].methods,
			}
		}
		oDomRect[k].methods.forEach(function(method){tmpdata[method] = value})
	}

	// raw data | gecko we failed (we already exited if trustworthy), other engines we're observing
	let btnDataColor = isGecko ? 'bad' : 15
	let btnData = addButton(btnDataColor, METRIC +'_data', 'data')
	addDisplay(17, METRIC +'_data', btnData)

	// FP
	for (const k of Object.keys(tmpdata).sort()) {data[k] = tmpdata[k]}
	hash = mini(data)
	let btn = addButton(15, METRIC, countPass +'/4')

	if (isGecko) {
		addBoth(15, METRIC, hash, btn, default_red, data)
	} else {
		addDisplay(15, METRIC, zNA + s99 +'['+ mini(sDetail[isScope][METRIC +'_data']) +']'+ sc)
		addData(15, METRIC, zNA)
	}
	return
}

function get_element_keys(METRIC) {
	let t0 = nowFn()
	let list = [
		'a','audio','blockquote','button','canvas','data','datalist','del','details','dialog','dir','div',
		'fencedframe','font','form','geolocation','iframe','install','label','math','marquee','meter','ol','output',
		'param','pre','progress','script','slot','style','svg','template','textarea','time','title','usermedia'
	]
	let oIsSupported = {
		fencedframe: 'HTMLFencedFrameElement' in window,
		geolocation: 'HTMLGeolocationElement' in window,
		install: 'HTMLInstallElement' in window,
		usermedia: 'HTMLUserMediaElement' in window,
	}
	let skiplist = []
	for (const k of Object.keys(oIsSupported)) {if (false === oIsSupported[k]) {skiplist.push(k)}}
	list = list.filter(x => !skiplist.includes(x))

	let list_standalone = ['base','br','embed','hr','img','input','link','meta','object','source']
	let aList = [
		'<fieldset><legend></legend></fieldset>',
		'<map><area></map>',
		'<select><optgroup><option></option></optgroup></select>',
		'<table><col><tr><td></td></tr><tbody></tbody></table>',
		'<ul><li></li></ul>',
		'<video><track></video>',
	]
	list.forEach(function(item) {aList.push('<'+ item+'></'+ item+'>')})
	list_standalone.forEach(function(item) {aList.push('<'+ item+'>')})
	let aAdditional = ['<frameset><frame></frameset>'] // you can't do these when you have a body
	let aSkip = ['colgroup'] // can't seem to block colgroup when I add a col
	let aSkipAdditional = ['body','head','html'] // no point getting these twice

	let hash, btn ='', tamperBtn = '', data='', notation = isBBESR ? bb_red : ''
	let oRaw = {}
	try {
		if (runSE) {foo++}
		// LIST
		let parser = new DOMParser
		let doc = parser.parseFromString(aList.join(''), "text/html")
		let obj = doc.all // servo: obj is undefined
		for (const k of Object.keys(obj)) {
			let name = obj[k].localName
			if (!aSkip.includes(name)) {
				let keys = []
				for (const key in obj[k]) {keys.push(key)}
				oRaw[name] = {'hash': mini(keys), 'data': keys}
			}
		}
		// ADDITIONAL
		doc = parser.parseFromString(aAdditional.join(''), "text/html")
		obj = doc.all
		for (const k of Object.keys(obj)) {
			let name = obj[k].localName
			if (!aSkipAdditional.includes(name)) {
				let keys = []
				for (const key in obj[k]) {keys.push(key)}
				oRaw[name] = {'hash': mini(keys), 'data': keys}
			}
		}

		// group by hash + split array
		let oTemp = {}, oCommon = {}, oTamper = {'common': {}, 'elements': {}}, oPre = {}, oCount = {}
		let splitValue = isGecko ? 'click' : 'title' // set a baseline
		try {splitValue = oRaw.head.data[0]} catch(e) {} // lookup it up
		for (const k of Object.keys(oRaw).sort()) {
			let key = oRaw[k].hash
			if (undefined == oTemp[key]) {
				// split
				let keys = oRaw[k].data, aPre = [], aCommon = []
				let splitUsed = splitValue
				if ('math' == k || 'svg' == k) {
					if (keys.includes('classList')) {splitUsed = 'classList' } // works on blink + gecko
				}
				let splitIndex = keys.indexOf(splitUsed)
				let aTamper = [], tamperhash
				// element
				aPre = keys.slice(0, splitIndex)
				// common
				aCommon = keys.slice(splitIndex, keys.length)
				let commonhash = mini(aCommon)
				// common tampering
				if (oCommon[commonhash] == undefined) {
					aTamper = []
					oCount[commonhash] = 0
					oCommon[commonhash] = aCommon
					aCommon.forEach(function(item) {if (item.includes(' ')) {aTamper.push(item)}})
					if (aTamper.length) {
						tamperhash = mini(aTamper)
						if (undefined == oTamper.common[tamperhash]) {
							oTamper.common[tamperhash] = {'data': aTamper, 'group': [commonhash]}
						} else {
							oTamper.common[tamperhash].group.push(commonhash)
						}
					}
				}
				oCount[commonhash] = oCount[commonhash] + 1
				// add the commonhash to pre data
				// note: because aPre contains the commonhash, no aPre data can be alike across different commons
					// i.e two elements with the same aPre of X: one has a commonhash of C1, the other C2
					// the final aPres will always be unique: [x,C1] and [x, C2]
				aPre.push(commonhash)
				oTemp[key] = {'data': aPre, 'group': [k]}
			} else {
				oTemp[key].group.push(k)
			}
		}
		// group elements into keys
		for (const k of Object.keys(oTemp)) {
			let key = oTemp[k].group.sort()
			oPre[key.join(' ')] = oTemp[k].data
		}
		// get most common as control
		let ctrlcount = 0, ctrlkey
		for (const k of Object.keys(oCount)) {
			if (oCount[k] > ctrlcount) {ctrlkey = k; ctrlcount = oCount[k]}
		}
		ctrlcount = oCommon[ctrlkey].length
		let ctrldata = oCommon[ctrlkey]
		// simplify common
		for (const k of Object.keys(oCommon)) {
			if (ctrlkey !== k) {
				// if the test array is only a few LESS than the control
				let diff = ctrlcount - oCommon[k].length
				if (diff > 0 && diff < 10) {
					// what is missing in the test array
					let aNotInCtrl = ctrldata.filter(x => !oCommon[k].includes(x))
					// remove those from ctrl and if hashes match then ...
					let aCtrlMinusMissing = ctrldata.filter(x => !aNotInCtrl.includes(x))
					if (mini(aCtrlMinusMissing) == k) {
						// identical except for those missing: simplify
						oCommon[k] = [ctrlkey]
						aNotInCtrl.forEach(function(item){oCommon[k].push('-'+ item)})
					}
				}
			}
		}
		// build fingerprint
		let counter = 0
		data = {'common': {}, 'elements': {}}
		for (const k of Object.keys(oCommon).sort()) {
			counter++ // start at 1
			data.common[(counter+'').padStart(2,'0') +'. '+ k] = oCommon[k]
		}
		for (const k of Object.keys(oPre).sort()) {data.elements[k] = oPre[k]}
		hash = mini(data); btn = addButton(15, METRIC)
		// health: BB only if ESR
		if (isBBESR) {
			// hashes must be calculated on HTTPS not file schema
			// awaiting BB16
			// key: standard | safer (including webgl clicked-to-play - has no effect AFAICT)
			if ('5ea234fa' == hash || 'dca895b5' == hash) {notation = bb_green} // windows
		}

		// tampering: this is for display info only, the data is already in the FP
		// add element tampering
		for (const k of Object.keys(oPre).sort()) {
			let aTamper = []
			oPre[k].forEach(function(item) {if (item.includes(' ')) {aTamper.push(item)}})
			if (aTamper.length) {
				let tamperhash = mini(aTamper)
				let key = k.split(' ')
				if (undefined == oTamper.elements[tamperhash]) {
					oTamper.elements[tamperhash] = {'data': aTamper, 'group': key}
				} else {
					let tmpArray = oTamper.elements[tamperhash].group.concat(key)
					oTamper.elements[tamperhash].group = tmpArray
				}
			}
		}
		// simplify/cleanup oTamper
		if (Object.keys(oTamper.common).length || Object.keys(oTamper.elements).length) {
			//console.log(oTamper)
			let obj = {}
			for (const k of Object.keys(oTamper).sort()) {
				for (const t of Object.keys(oTamper[k])) {
					if (undefined == obj[k]) {obj[k] = {}}
					let key = oTamper[k][t].group.sort()
					key = key.join(' ')
					obj[k][key] = oTamper[k][t].data
				}
			}
			//console.log(obj)
			sDetail[isScope][METRIC +'_tampered'] = obj
			tamperBtn = addButton(15, METRIC +'_tampered','tampered')
		}
	} catch(e) {
		hash = e; data = zErrLog
	}

	addBoth(15, METRIC, hash, btn + tamperBtn, notation, data)
	log_perf(15, METRIC, t0)
	return
}

function get_element_font(METRIC, isLies) {
	// https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/absolute-size
	const id = 'element-fp'
	let hash, btn ='', data = {}, method
	let aStyles = ['cursive','fangsong','fantasy','math','monospace','sans-serif','serif','system-ui']
	let aSizes = ['medium'] // everything is relative to medium: so that's all we need in _this_ test

	try {
		const doc = document
		const div = doc.createElement('div')
		div.setAttribute('id', id)
		doc.body.appendChild(div)
		let oData = {}, tmpobj = {}
		aStyles.forEach(function(style){		
			let tmpsizes = [], isFirst = aStyles[0] == style
			aSizes.forEach(function(size) {
				let isTypeCheck = isFirst && size == aSizes[0]
				// create + measure each individually as preceeding elements can affect subsequent ones
				dom[id].innerHTML = "<div style='font-size:"+ size +";' class='"+ style +"'>...</div>"
				let target = div.firstChild
				method = measureFn(target, METRIC)
				// width+height = max entropy AFAICT but lets add x and y becuz we can
				if (isTypeCheck) {
					if (undefined !== method.error) {throw method.errorstring}
					[method.width, method.height, method.x, method.y].forEach(function(item) {
						if (runST) {item = isLine ? undefined : '1'}
						let typeCheck = typeFn(item)
						if ('number' !== typeCheck) {throw zErrType + typeCheck}
					})
				}
				tmpsizes.push(method.width, method.height, method.x, method.y)
			})
			let sizehash = mini(tmpsizes)
			if (oData[sizehash] == undefined) {oData[sizehash] = {data: tmpsizes, group: [style]}
			} else {oData[sizehash].group.push(style)}
		})

		// group by styles
		for (const k of Object.keys(oData)){data[oData[k].group.join(' ')] = oData[k].data}
		hash = mini(data); btn = addButton(15, METRIC)
	} catch(e) {
		hash = e; data = zErrLog
	}
	removeElementFn(id)
	addBoth(15, METRIC, hash, btn,'', data, isLies)
	return
}

function get_element_forms(METRIC, isLies) {
	// 2076738, 2076789: PEPCS: position positive gecko | geo, camera, mic

	let t0 = nowFn()
	let hash, btn ='', data = {}, tmpdata = {}, newobj = {}

	// build items
	let eStr = '.'
	let oIsSupported = {
		geolocation: 'HTMLGeolocationElement' in window,
		install: 'HTMLInstallElement' in window,
		usermedia: 'HTMLUserMediaElement' in window,
		// camera: false,
		// microphone: false,
	}
	let oForms = {
		details: '<details></details>',
		details_open: '<details open="">'+ eStr +'</details>',
		progress: '<progress></progress>',
		select: '<select></select>',
		select_multiple: '<select multiple=""></select>',
			// select + select_multiple don't need any content(options)
			// select multiple is affected by scrollbars
		select_optgroup: '<select multiple=""><optgroup label ="'+ eStr +'"></optgroup></select>',
		select_option: '<select multiple=""><option>'+ eStr +'</option></select>',
		textarea: '<textarea></textarea>',
		textarea_3x5: '<textarea cols="5" rows="3"></textarea>',

		// if supported
		geolocation: '<geolocation></geolocation>',
		install: '<install></install>',
		usermedia: '<usermedia></usermedia>',
		// camera: '<camera></camera>',
		// microphone: '<microphone></microphone>',
	}
	let aInput = [
		'button','checkbox','color','date','datetime-local','file','image',
		'month','number','radio','range','reset','submit','time','week',
	]
	aInput.forEach(function(item) {oForms[item] = '<input type="'+ item+'">' })
	// tzp items
	let oFormsTZP = {
		// N native U unstyled V vertical H horizontal
		'NH': [
			'button','checkbox','color','date','datetime-local','details','details_open',
			'file','image','number','progress','radio',
			'range','reset','select','submit','textarea','time',
			'select_multiple','textarea_3x5',
			// for blink
				// note: month + week are same as number but not in chrome | gecko may follow suit
			'month','week',
			// if supported: requires special handling
			'geolocation','install','usermedia'
		],
		'NV': ['select_optgroup','select_option'], // to get diff in blink
		// unstyled
			// 'checkbox','radio','select': show a diff to native in gecko + blink at least
			// 'range': gecko only
		'UH': ['checkbox','radio','range','select'],
	}
	// populate list
	let oList = {}
	for (const t of Object.keys(oFormsTZP).sort()) {
		if (undefined !== oFormsTZP[t] && oFormsTZP[t].length) {
			oList[t] = {}
			let array = oFormsTZP[t].sort()
			array.forEach(function(item) {
				if (undefined !== oForms[item]) {oList[t][item] = oForms[item]}
			})
		}
	}
	//console.log(oList)

	let width, height, x, y, method

	let totalTests = 0
	let setIndividual = new Set() // individual measurements from x,y,width,height
	let setMeasure = new Set() // sets of x,y,width + height
	let setElement = new Set()

	const id = 'element-fp'
	try {
		const doc = document
		const div = doc.createElement('div')
		div.setAttribute('id', id)
		doc.body.appendChild(div)
		let parent = dom[id], isFirst = true

		for (const k of Object.keys(oList)) {
			let key = (k[0] == 'N' ? 'native' : 'unstyled') +'_'+ (k[1] == 'H' ? 'horizontal' : 'vertical')
			tmpdata[key] = {}, newobj[key] = {}, data[key] = {}
			for (const j of Object.keys(oList[k])) {
				let itemdata
				if (undefined !== oIsSupported[j]) {
					// handle special items: add a placeholder if supported (we will update later)
					if (true === oIsSupported[j]) {
						itemdata = 'TBA'
						setElement.add(j)
					}
				} else {
					setElement.add(j)
					// important to clear the div so no other elements can affect measurements
					parent.innerHTML =''
					parent.innerHTML = oList[k][j]
					let target = parent.firstChild
					// revert everything + get final target
					for (let i = 0; i < 10; i++) {
						//if (isRevert) {target.classList.add('revert')}
						let newtarget = target.children[0]
						if (undefined == newtarget) {break}
						target = newtarget
					}
					// add writing-mode: ignore horizontal
					if ('V' == k[1]) {target.style.setProperty('writing-mode', 'vertical-lr')}
					// add unstyled
					if ('U' == k[0]) {target.classList.add('unstyled')}
					method = measureFn(target, METRIC)
					itemdata = [method.width, method.height, method.x, method.y]
					// first result: check for error and type check
					if (isFirst) {
						isFirst = false
						if (undefined !== method.error) {throw method.errorstring}
						itemdata.forEach(function(item){
							if (runST) {item = null}
							let typeCheck = typeFn(item)
							if ('number' !== typeCheck) {throw zErrType + typeCheck}
						})
					}
				}
				if (undefined !== itemdata) {
					let itemhash = mini(itemdata) +' '
					//console.log(j, oList[k][j], itemdata, itemhash)
					if (undefined == tmpdata[key][itemhash]) {tmpdata[key][itemhash] = {'data': itemdata, 'group': [j]}
					} else {tmpdata[key][itemhash]['group'].push(j)}
					// stats
					totalTests++
					if (itemdata !== 'TBA') { // check for TBA
						itemdata.forEach(function(num) {setIndividual.add(num)})
						setMeasure.add(itemhash)
					}
				}
			}
		}
		//console.log(tmpdata)

		// group by results
		for (const key of Object.keys(tmpdata)) {
			for (const k of Object.keys(tmpdata[key])) {newobj[key][tmpdata[key][k].group.join(' ')] = tmpdata[key][k]['data']}
		}
		for (const key of Object.keys(newobj)) {
			for (const k of Object.keys(newobj[key]).sort()) {data[key][k] = newobj[key][k]}
		}
		let btnStr = (setIndividual.size +'').padStart(3,'_') +'/'+ (setMeasure.size * 4)
		let percentage = (setIndividual.size/(setMeasure.size * 4)) * 100
		let extraStr = ' ['+ percentage.toFixed(1) +'% | '+ setElement.size +'/'+ setMeasure.size +'/'+ totalTests +']'
		hash = mini(data), btn = addButton(15, METRIC, btnStr) + extraStr
	} catch(e) {
		hash = e; data = zErrLog
	}
	removeElementFn(id)
	addBoth(15, METRIC, hash, btn,'', data, isLies)
	log_perf(15, METRIC, t0)
	return
}

function get_element_lang(METRIC, isLies) {
	// https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/lang
	/* notes
	- this test exposes subpixels, default+available fonts/fallback-fonts per script and default script sizes
	- it does not expose language or locale changes: except in blink setting the UI language alters at least
		system-ui, but that's equivalency of navigator (the language is added to navigator.languages)
	- we will expose locale/lang in a different test that uses chars per script
	*/
	/*
	perf: absolutely horrible
	- FF cold: 125 134 134 136
	- FF cold with mono/serif/sans hardcoded into the html: 61 72 62 59 63
	- reruns: ~35ms
	ToDo: can we reduce the tests, even per platform or browser
	- e.g. chrome has a lot of lang redundancy on windows (and I don't see any way to change settings)
		blink windows: group "bn bo cr en gez gu he hy ka km kn ml my or pa si ta te th x-math" seems inevitable
	*/
	let t0 = nowFn()
	const id = 'element-fp'
	let hash, btn ='', data = {}, method, isFirst = true
	let aLang = [
		// one of each script (from default script sizes)
		'ar','bn','bo','cr','el','en','gez','gu','he','hi','hy','ja','ka','km','kn','ko',
		'ml','my','or','pa','ru','si','ta','te','th','x-math','zh-CN','zh-HK','zh-TW',
	]
	// sizes: ignore
		// 'default': we already know default generic-family - see font_sizes_base
		// 'emoji' : we not actually testing any emojis so this == default
		// 'ui-monospace','ui-rounded','ui-sans-serif','ui-serif': not supported yet
	let aStyles = ['cursive','fangsong','fantasy','math','monospace','sans-serif','serif','system-ui']
	let aSizes = ['xxx-large']
	let oTweaks = {
		'km': ['small','xxx-large',], // win TB
		'te': ['small','xxx-large',], // win TB
		'zh-HK': ['small','xxx-large',], // win
		'zh-TW': ['small','xxx-large',], // win
	}

	try {
		const doc = document
		const div = doc.createElement('div')
		div.setAttribute('id', id)
		doc.body.appendChild(div)
		let oData = {}, newobj = {}
		// collect
		aLang.forEach(function(lang) {
			let tmpobj = {}
			aStyles.forEach(function(style){
				let tmpsizes = []
				let arraySizes = undefined == oTweaks[lang] ? aSizes : oTweaks[lang]
				let isOneSize = arraySizes.length == 1
				arraySizes.forEach(function(size) {
					// create + measure each individually as preceeding elements can affect subsequent ones
					dom[id].innerHTML = "<div lang='"+ lang +"' style='font-size:"+ size +";' class='"+ style +"'>...</div>"
					let target = dom[id].firstChild
					method = measureFn(target, METRIC)
					// first result: check for error and type check
					if (isFirst) {
						isFirst = false
						if (undefined !== method.error) {throw method.errorstring}
						let itemdata = [method.width, method.height, method.x, method.y]
						itemdata.forEach(function(item){
							if (runST) {item = null}
							let typeCheck = typeFn(item)
							if ('number' !== typeCheck) {throw zErrType + typeCheck}
						})
					}
					if (isOneSize) {
						tmpsizes.push(method.width, method.height, method.x, method.y)
					} else {
						tmpsizes.push([method.width, method.height, method.x, method.y])
					}
				})
				tmpobj[style] = tmpsizes
			})
			// group lang hash
			let langhash = mini(tmpobj) +' '
			if (undefined == newobj[langhash]) {
				// group style hash
				let styleobj = {}
				for (const s of Object.keys(tmpobj)) {
					let stylehash = mini(tmpobj[s]) +' '
					if (undefined == styleobj[stylehash]) {
						styleobj[stylehash] = {'data': tmpobj[s], 'group': [s]}
					} else {
						styleobj[stylehash].group.push(s)
					}
				}
				newobj[langhash] = {'data': styleobj, 'group': [lang]}
			} else {
				newobj[langhash].group.push(lang)
			}
		})
		// group by lang then styles
		for (const k of Object.keys(newobj)) {
			let key = newobj[k].group.join(' '), tmpobj = {}
			for (const s of Object.keys(newobj[k].data)) {
				tmpobj[newobj[k].data[s].group.join(' ')] = newobj[k].data[s].data
			}
			data[key] = tmpobj
		}
		hash = mini(data); btn = addButton(15, METRIC) +' ['+ (nowFn()-t0).toFixed(0) +' ms]'
	} catch(e) {
		hash = e; data = zErrLog
	}
	removeElementFn(id)
	addBoth(15, METRIC, hash, btn,'', data, isLies)
	log_perf(15, METRIC, t0)
	return
}

function get_element_math(METRIC, isLies) {
	// https://developer.mozilla.org/en-US/docs/Web/MathML/Reference/Element

	let t0 = nowFn()
	const id = 'element-fp'
	const sizetype = 'px', sizes = [33,99,111], sizectl = sizes[0]
	let hash, btn ='', data = {}, notation = isBB ? bb_slider_red : ''
	try {
		// create element
		const doc = document
		const div = doc.createElement('div')
		div.setAttribute('id', id)
		doc.body.appendChild(div)

 		let divcontrol = "<div id='mathmldivctrl' style='font-size: "
			+ sizectl + sizetype +";'>x=−b ±b2−4 ac 2a</div>"
		let mathmlstr = "<math><mrow><mi>x</mi><mo>=</mo><mfrac><mrow><mo form='prefix'>&minus;</mo>"
		+"<mi>b</mi><mo>&PlusMinus;</mo><msqrt><msup><mi>b</mi><mn>2</mn></msup><mo>&minus;</mo><mn>4</mn>"
		+"<mo>&InvisibleTimes;</mo><mi>a</mi><mo>&InvisibleTimes;</mo><mi>c</mi></msqrt></mrow>"
		+"<mrow><mn>2</mn><mo>&InvisibleTimes;</mo><mi>a</mi></mrow></mfrac></mrow></math>"
		let divcontent =''
		sizes.forEach(function(size) {
			divcontent += "<div id='mathmldiv"+ size +"' style='font-size:"
			+ size + sizetype +";'><span id='mathmlspan"+ size +"'>"+ mathmlstr +"</span></div>"
		})
		doc.getElementById(id).innerHTML = divcontrol + divcontent

		// measure
		let control, width, height, methodW, methodH
		let targetC = dom['mathmldivctrl'], targetH, targetW
		let isDiff, wType, hType
		sizes.forEach(function(size) {
			targetH = dom['mathmldiv'+size]; targetW = dom['mathmlspan'+size]
			let isCtrlSize = size == sizectl
			size = size + sizetype

			// get div height and span width
			methodH = measureFn(targetH, METRIC)
			methodW = measureFn(targetW, METRIC)
			width = methodW.width
			height = methodH.height

			// one time: first elment + size
				// get a control size (for diffs) to detemine if mathml is enabled
			if (isCtrlSize) {
				methodH = measureFn(targetC, METRIC)
				control = methodH.height
				if (undefined !== methodH.error) {throw methodH.errorstring}
				if (undefined !== methodH.error) {throw methodH.errorstring}
				if (undefined !== methodW.error) {throw methodW.errorstring}
				// first item check/diff
				if (runST) {width = {}, height = ' '}
				wType = typeFn(width); hType = typeFn(height)
				if ('number' !== wType || 'number' !== hType) {
					throw zErrType + (wType == hType ? wType : wType +' x '+ hType)
				}
				isDiff = height - control
			}
			data[size] = [width, height]
		})
		let displayEnabled =''
		let isEnabled = Math.abs(isDiff) > 0.001
		if (!isSmart || !isLies) {
			data['enabled'] = isEnabled
			displayEnabled = ' ['+ (isEnabled ? zE : zD) +']'
		}
		if (isBB) {notation = isEnabled ? bb_standard : bb_safer}
		hash = mini(data); btn = addButton(15, METRIC) + displayEnabled
	} catch(e) {
		hash = e; data = zErrLog
	}
	removeElementFn(id)
	addBoth(15, METRIC, hash, btn, notation, data, isLies)
	log_perf(15, METRIC, t0)
	return
}

function get_element_other(METRIC, isLies) {
	/* NOTE
	TZP uses isDomRect, the default being 0 (element.getBoundingClientRect). When
	falling back to other domrect methods, some differences can occur (per engine)
	- e.g. gecko: rt (vertical only) and audio (FF153 or lower in both writing modes) measure differently with 2
	- e.g. blink: q measures differently if 1 or 3 (horizontal) or 2 (vertical), rt has mismatches
	- e.g. blink + gecko: marquee can't be vertical - see PoC: errors + mismatches + inner windfow sizes affects measurements
	- e.g. servo: as of June 2026: everything mismatches
	i.e nothing is guaranteed due to engine code changes. Ideally this wouldn't happen, but ultimately
	it is equivalency of isDomRect - currently only gecko uses isDomRect for fallback

	Additionally, some elements (per engine) require display:inline otherwise errors and/or
	measurement	differences can occur

	They could all likely be inline but being selective allows us to generate more unique
	individual measuremments and unique elements, without artificially creating more
	uniqueness - and/or to generate measuremeants with lots of decimal places
	- e.g. figure, hr, marquee... were already uniquely sized elements
	*/

	let t0 = nowFn()
	let hash, btn ='', data = {}

	// note: some elements we insert character(s) (var eStr) to a) force a height
	// or b) for unique measurements without a char to get more precision/decimal places
	// always use the same char
	let eStr = '.'
	let oSpecial = {
		// resets to parent.firstChild | then if an integer, selects that child item
		'hgroup': '', // revert to parent first child
	}

	let oList = {
		// AFAICT audio/video, canvas, iframe + img don't respect writing-mode
		// use horizontal by default: less work (adding attributes)
		'horizontal' : {
			a: '<a href="">'+ eStr +'</a>',
			audio: '<audio controls=""></audio>',
			big_nested: '<big><big>'+ eStr +'</big></big>',
			br: '<br>',
			button: '<button></button>', // this is not the same as input type='button'
			canvas: '<canvas></canvas>',
			caption: '<table><caption style="display:inline;">'+ eStr +'</caption></table>',
			dt: '<dl><dt>'+ eStr +'</dt></dl>',
			fieldset: '<fieldset></fieldset>',
			figure: '<figure style="display:inline;"></figure>',
			hgroup: '<hgroup><h1>.</h1><p class="revert">.</p></hgroup>', // code doesn't revert 2nd child so hardcode it
			hr: '<hr style="display:inline;">',
			iframe: '<iframe>'+ eStr +'</iframe>',
			img: '<img>', // unique on android
			legend: '<fieldset><legend>'+ eStr +'</legend></fieldset>',
			marquee: '<marquee style="display:inline">'+ eStr +'</marquee>',
			menu_li: '<menu>'+ eStr +'<li></li></menu>',
			meter: '<meter></meter>',
			search: '<search></search>',
			td: '<table><tr><td></td></tr></table>',
			tfoot: '<table><tfoot></tfoot></table>',
			ol_li: '<ol><li>'+ eStr +'</li></ol>',
			ul_li: '<ul><li>'+ eStr +'</li></ul>',
		},
		// these verticals should/could add more more unique individual measurements [1]: depends on scaling
		// [1] more could expose greater rendering/subpixel entropy
		'vertical' : {
			article: '<article>'+ eStr +'</article>', // vertical for android blink
			dd: '<dl><dd>'+ eStr +'</dd></dl>',
			dialog: '<dialog open=""></dialog>',
			figcaption: '<figure><figcaption>'+ eStr +'</figcaption></figure>',
			li: '<ul><li></li></ul>',
			object: '<object>',
			optgroup: '<optgroup></optgroup>',
			plaintext: '<plaintext style="display:inline;">',
			rb: '<ruby><rb>'+ eStr +'</rb></ruby>',
			rt: '<ruby><rt style="display:inline">'+ eStr +'</rt></ruby>',
			rtc: '<ruby><rtc>'+ eStr +'</rtc></ruby>', // vertical for android blink
			summary: '<details><summary>'+ eStr +'</summary></details>',
			//'error': '<frame></frame>' // test error
		}
	}

	let aHorizontalAdd = ['b','big','blockquote','code','h1','h2','h3','h4','h5','h6','i','q','small','sub','ul']
	aHorizontalAdd.forEach(function(item){oList['horizontal'][item] = '<'+item+'>'+ eStr +'</'+item+'>'})
	let aVerticalAdd = ['dl','option','pre','sup']
	aVerticalAdd.forEach(function(item){oList['vertical'][item] = '<'+item+'>'+ eStr +'</'+item+'>'})
	//console.log(oList)

	let setIndividual = new Set() // individual measurements from x,y,width,height
	let setMeasure = new Set() // sets of x,y,width + height

	let width, height, x, y, method, tmpdata = {}
	const id = 'element-fp'
	try {
		const doc = document
		const div = doc.createElement('div')
		div.setAttribute('id', id)
		doc.body.appendChild(div)
		let parent = dom[id], isFirst = true
		for (const s of Object.keys(oList).sort()) {
			let itemdata
			tmpdata[s] = {}
			for (const k of Object.keys(oList[s]).sort()) {
				// set parent, determine target to measure and as we walk
				// the children, ensure no other css affects any element
				parent.innerHTML = oList[s][k]
				let target = parent.firstChild
				// revert everything
				for (let i = 0; i < 10; i++) {
					target.classList.add('revert')
					let newtarget = target.children[0]
					if (undefined == newtarget) {break}
					target = newtarget
				}
				// amend target
				if (undefined !== oSpecial[k]) {
					let intTarget = oSpecial[k]; target = parent.firstChild
					if (Number.isInteger(intTarget)) {target = target.children[intTarget]}
				}
				// add writing-mode: ignore horizontal
				if ('vertical' == s) {target.style.setProperty('writing-mode', 'vertical-lr')}
				method = measureFn(target, METRIC)
				// typecheck
				itemdata = [method.width, method.height, method.x, method.y]
				// first result: check for error and type check
				if (isFirst) {
					isFirst = false
					if (undefined !== method.error) {throw method.errorstring}
					itemdata.forEach(function(item){
						if (runST) {item = null}
						let typeCheck = typeFn(item)
						if ('number' !== typeCheck) {throw zErrType + typeCheck}
					})
				}
				let itemhash = mini(itemdata)
				if (undefined == tmpdata[s][itemhash]) {
					tmpdata[s][itemhash] = {'data': itemdata, 'group': [k]}
					// uniqueness
					itemdata.forEach(function(num) {setIndividual.add(num)})
					setMeasure.add(itemhash)
				} else {tmpdata[s][itemhash]['group'].push(k)}
			}
		}
		// group by results
		let newobj = {}
		for (const s of Object.keys(tmpdata)) {
			newobj[s] = {}
			for (const k of Object.keys(tmpdata[s])) {
				let keydata = tmpdata[s][k].group.sort()
				newobj[s][keydata.join(' ')] = tmpdata[s][k]['data']
			}
		}
		let uniqueTests = 0, totalTests = 0
		for (const s of Object.keys(newobj)) {
			data[s] = {}
			for (const k of Object.keys(newobj[s]).sort()) {data[s][k] = newobj[s][k]}
			totalTests += Object.keys(oList[s]).length
			uniqueTests += Object.keys(data[s]).length
		}
		let btnStr = (setIndividual.size +'').padStart(3,'_') +'/'+ (setMeasure.size * 4)
		let percentage = (setIndividual.size/(setMeasure.size * 4)) * 100
		let extraStr = ' ['+ percentage.toFixed(1) +'% | '+ setMeasure.size +'/'+ uniqueTests +'/'+ totalTests +']'
		hash = mini(data); btn = addButton(15, METRIC, btnStr) + extraStr
	} catch(e) {
		hash = e; data = zErrLog
	}
	removeElementFn(id)
	addBoth(15, METRIC, hash, btn,'', data, isLies)
	log_perf(15, METRIC, t0)
	return
}

function get_element_scrollbars(METRIC, isLies) {
  // https://bugzilla.mozilla.org/show_bug.cgi?id=1786665
		// ui.useOverlayScrollbars: 0 = yes, 1 = no
		// widget.non-native-theme.scrollbar.size.override <-- non-overlay only in css pixels at full zoom (default 0)
			// this bypasses TB and changes auto + thin
		// widget.non-native-theme.scrollbar.style = values 0 to 5 (default, mac, gtk, android, win10, win11)
			// values 1,2,3 bypass TB and change both sizes
		// layout.css.scrollbar-width-thin.disabled = true
			// this bypasses TB and changes thin to match auto
		// widget.non-native-theme.win.scrollbar.use-system-size = boolean

	// FF143+ layout.testing.scrollbars.always-hidden has no effect on measurements
		// maybe it only affects the viewport?
	let oData = {'auto': {}, 'thin': {}}, oDataW = {'auto': {}, 'thin': {}}
	let aAuto = [], aThin = []
	let list = ['auto','thin']
	let element

	function get_scroll(type ='') {
		list.forEach(function(p) {
			// element
			let value, item = 'element'
			try {
				element.style['scrollbar-width'] = p
				let target = element.children[0]
				let width, method
				method = measureFn(target, METRIC)
				if (undefined !== method.error) {throw method.errorstring}
				width = method.width
				if (runST) {width = NaN} else if (runSI) {width = 101}
				let typeCheck = typeFn(width)
				if ('number' !== typeCheck) {throw zErrType + typeCheck}
				value = 100 - width // 100 set in html, not affected by zoom
				if (value < 0) {throw zErrInvalid +'< 0'}
				// get scrollbar width for json overlay
				if (undefined == isScrollbar && 'auto' == p) {isScrollbar = value}
			} catch(e) {
				value = zErr
				log_error(15, METRIC +'_'+ p +'_'+ type + item, e)
			}
			let fpvalue = value
			if (isLies && zErr !== value) {
				value = log_known(15, METRIC +'_'+ p +'_'+ type + item, value)
				fpvalue = zLIE
			}
			if ('' == type) {oData[p][item] = fpvalue} else {oDataW[p][item] = fpvalue}
			if ('auto' == p) {aAuto.push(value)} else {aThin.push(value)}

			// scrollWidth
			value = undefined, item = 'scrollWidth'
			try {
				element.style['scrollbar-width'] = p
				value = 100 - element.scrollWidth
				if (runST) {value = NaN} else if (runSI) {value = -1}
				let typeCheck = typeFn(value)
				if ('number' !== typeCheck) {throw zErrType + typeCheck}
				if (value < 0) {throw zErrInvalid +'< 0'}
				// get scrollbar width for json overlay
				if (undefined == isScrollbar && 'auto' == p) {isScrollbar = value}
			} catch(e) {
				value = zErr
				log_error(15, METRIC +'_'+ p +'_'+ type + item, e)
			}
			if ('' == type) {oData[p][item] = value} else {oDataW[p][item] = value}
			if ('auto' == p) {aAuto.push(value)} else {aThin.push(value)}
		})
	}

	try {
		element = dom.tzpScroll
		element.classList.remove('tzpScrollbar')
		get_scroll()
		if (undefined == isScrollbar) {isScrollbar = 20}
		// FF151: 1977511 layout.css.fake-webkit-scrollbar.enabled | FF153+: 2038877 default true
		// FF155: 2061547 limited to an allowlist
		// https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Selectors/::-webkit-scrollbar
		element.classList.add('tzpScrollbar')
		get_scroll('webkit_')
		// add webkit if not identical to default
		if (mini(oData) !== mini(oDataW)) {
			for (const p of Object.keys(oDataW)) {
				for (const k of Object.keys(oDataW[p])) {oData[p]['webkit_'+ k] = oDataW[p][k]}
			}
		}
		// not quite how I should display mixed results but it's only a display: without fuckery it should be just fine
		addDisplay(15, METRIC, dedupeArray(aAuto, true) +' | '+ dedupeArray(aThin, true))
		addData(15, METRIC, oData, mini(oData))
		return
	} catch(e) {
		addBoth(15, METRIC, log_error(15, METRIC, e))
		return
	}
}

const outputElements = () => new Promise(resolve => {
	if (gRun && sectionIgnore.includes('elements')) {return resolve()}

	let isLies = isDomRect == -1
	Promise.all([
		get_domrect('domrect'),
		get_element_font('element_font', isLies),
		get_element_keys('element_keys'),
		get_element_forms('element_forms', isLies),
		get_element_math('element_math', isLies),
		get_element_other('element_other', isLies),
		get_element_scrollbars('element_scrollbars', isLies),
		get_element_lang('element_lang', isLies),
	]).then(function(){
		return resolve()
	})
})

countJS(15)
