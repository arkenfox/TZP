'use strict';
dom = getUniqueElements()

function getUniqueElements() {
	const dom = document.getElementsByTagName('*')
	return new Proxy(dom, {
		get: function(obj, prop) {return obj[prop]},
		set: function(obj, prop, val) {obj[prop].textContent = `${val}`; return true}
	})
}

/*** GENERIC ***/

function measureFn(target, metric) {
	let method, type = isDomRect
	//type = 2 // test
	try {
		if (runSE) {foo++}
		if (type < 1) {method = target.getBoundingClientRect() // get a result regardless
		} else if (type == 1) {method = target.getClientRects()[0]
		} else {
			let range = document.createRange(); range.selectNode(target)
			method = 2 == type ? range.getBoundingClientRect() : range.getClientRects()[0]
		}
		return method
	} catch(e) {
		return {'error': true, 'errorstring': e+''}
	}
}

const newFn = x => typeof x != 'string' ? x : new Function(x)()
function nowFn() {if (isPerf) {return performance.now()}; return}
function rnd_string() {return Math.random().toString(36).substring(2, 15)}
function rnd_number(min = 10000, max = 89999) {return Math.floor((Math.random() * (max))+min)} // default 5 digits
function rnd_word(len = 5) {
	let str = ''
	for (let i=0; i < len; i++) {str += Math.floor(Math.random() * 25 + 10).toString(36)}
	return str
}
function removeElementFn(id) {try {dom[id].remove()} catch(e) {}}
function addProxyLie(value) {sData[SECT99].push(value)}
function isProxyLie(value) {
	// ensure we only _use_ tampering in gecko smart mode
		// sect99 is now populated based on isProtoProxy which includes all gecko and can include other select engines
		// isSmart and isSmartDataMode are reset each run in smartFn
	if (isSmart || isSmartDataMode) {return sData[SECT99].includes(value)}
	return false
}
function setRandomEmoji(itemNo, positionNo) {
	// e.g. setRandomEmoji(0,1) would add a cat in box01 (top right) if gecko + prefers light

	// gecko desktop only
	if (!isGecko || !isDesktop) {return}
	// make event a coin toss unless we specify an itemNo or positionNo
	if (undefined == itemNo && undefined == positionNo) {if (Math.random() >= 0.5) {return}} 

	// way better in light mode (i.e TZP has dark background)
		// note: prefers-color-scheme can be toggled after the fact
	let pcs = false
	try {pcs = window.matchMedia('(prefers-color-scheme:light)').matches} catch(e) {}
	if (false === pcs) {return}

	// currently 21 emoji x 22 positions: 462 results
	let aEmoji = [
	// v1 2015
		'1F408', // cat
		'1F413', // rooster
		'1F427', // penguin
		'1F433', // spouting whale
		'1F344', // shroom
		'1F69C', // tractor
		'1F412', // monkey
		'1F418', // elephant
		['1F43F','FE0F'], // chipmunk
		'1F983', // turkey
		'1F409', // dragon
		'1F41E', // ladybird
		'1F33B', // sunflower
	// v3 2016
		'1F989', // owl
		'1F98B', // butterfly
		'1F98E', // lizard
	// v5 2017
		'1F996', // trex
	// v11 2018
		'1F99C', // parrot
		'1F99A', // peacock
		'1F9F8', // teddy bear
	// v13 2020
		'1F9A4', // dodo
	// v15 2023
		//['1F426','200D','1F525'], // phoenix : no good with twemoji
	]
	let aBoxes = ['00','01',30,40,60,61,70,71,80,81,90,91,100,101,110,120,140,141,150,161,180,191]
	let item, position

	// visual test: if 'all' then display all emojis
	if ('all' == itemNo) {
		let array = []
		positionNo = 0
		aEmoji.forEach(function(code){
			if ('string' == typeof code) {
				item = String.fromCodePoint('0x'+ code)
			} else {
				item = ''
				code.forEach(function(part){
					item += String.fromCodePoint('0x'+ part)
				})
			}
			array.push(item)
			if (undefined !== aBoxes[positionNo]) {
				position = aBoxes[positionNo]
				dom['box'+ position].innerHTML = item
				positionNo++
			}
		})
		console.log(array)
		return
	}

	// choose emoji
	if ('number' !== typeFn(itemNo) || itemNo >= aEmoji.length) {itemNo = rnd_number(0, aEmoji.length)}
	let code = aEmoji[itemNo]
	if ('string' == typeof code) {
		item = String.fromCodePoint('0x'+ code)
	} else {
		item = ''
		code.forEach(function(part){
			item += String.fromCodePoint('0x'+ part)
		})
	}
	// choose position
	if ('number' !== typeFn(positionNo) || positionNo >= aBoxes.length) {positionNo = rnd_number(0, aBoxes.length)}
	position = aBoxes[positionNo]
	try {dom['box'+ position].innerHTML = item} catch(e) {}
	console.log(position, item)
}
function setSymbolsRandom() {
	// we can have a little fun
		// stick to monochrome characters | solids can be overbearing but not if small/narrow
	// note: make sure neither is a subset of the other
		// if (health.includes(tick)) {countSuccess++} <- with '=','!=' a fail would be counted as a pass
	let aPairs = [
		[tick0, cross0], // original
		[':)','˙◠˙', true], //[':)','°◠°', true],
		['△','▽', true], ['▲','▼'], ['==','!=', true],
	]
	// i.e: multiplier 6 = 0-5 inclusive
	// we use floor, not round, so each number has an even chance
	let x = Math.floor(Math.random() * (aPairs.length))
	let g = aPairs[x][0], b = aPairs[x][1]
	let isBold = true === aPairs[x][2]
	setSymbols(g, b, isBold)
}
function setSymbols(newtick = '', newcross ='', isBold = false) {
	if (!isGecko) {return}
	if (0 == Object.keys(oSymbols).length) {
		let aSymbols = ['0058','0078','00D7','03A7','0425','0445','2613', '2713','2715',
		'2716','2A09','2A2F','1F5F8','2717','1F5F4', '1F7A9','1F7AA']
		try {aSymbols.forEach(function(code){oSymbols[code] = String.fromCodePoint('0x'+ code)})} catch(e) {}
	}
	// example: ('2713','0058') current: &check, latin capital X
	try {
		// note: not all characters have a length of 1
		if (newtick.length) {
			if (newtick.length < 4) {tick = newtick} else {tick = String.fromCodePoint('0x'+ newtick)}
		}
		if (newcross.length) {
			if (newcross.length < 4) {cross = newcross} else {cross = String.fromCodePoint('0x'+ newcross)}
		}
		setNotations(isBold)
		if (isBB) {setNotationsBB(isMB)}
	} catch(e) {}
}
function smartFn(type) {
	// reset
	isFile = 'file:' == location.protocol
	isSmartDataMode = false
	isSmart = false
	// calculate
	if (isVer >= isSmartMin) {
		if ('early' == type) {
			// we do not know isBB yet
			if (isSmartAllowed) {isSmart = true}
		} else {
			// must be smart: but we can create blocks, set criteria for what to allow
				// e.g. to block TB15 due to too much noise during development
				// make sure to cater for isSmartAllowed so it can be overriden via console for reruns
			//if (isSmartAllowed || !isTB) {isSmart = true} // example
			isSmart = true
		}
		//console.log(type, isSmart)
		isSmartDataMode = !isSmart // isSmartDataMode must be the opposite
		if ('final' == type && isSmartDataMode) {run_basic('data-only')}
	}
}

function typeFn(item, isSimple = false) {
	// return a more detailed result
	let type = typeof item
	if ('string' === type) {
		if (!isSimple) {
			if ('' === item) {type = 'empty string'} else if ('' === item.trim()) {type = 'whitespace'}
		}
	} else if ('number' === type) {
		if (Number.isNaN(item)) {type = 'NaN'} else if (Infinity === item) {type = 'Infinity'}
	} else if ('object' === type) {
		if (Array.isArray(item)) {
			type = 'array'
			if (!isSimple && !item.length) {type = 'empty array'}
		} else if (null === item) {type = 'null'
		} else {
			if (!isSimple) {
				try {if (0 === Object.keys(item).length) {type = 'empty object'}} catch(e) {}
			}
		}
	}
	// do nothing: undefined, bigint, boolean, function
	return type +'' // make sure we return a string
}

function testtypeFn(isSimple = false) {
	let bigint = 9007199254740991
	try {bigint = BigInt(9007199254740991)} catch(e) {}
	let data = ['a','','  ', 1, 1.2, Infinity, NaN, [], [1], {}, {a: 1}, null,
		true, false, bigint, undefined, function foobar() {},]
	data.forEach(function(item) {
		let type = typeFn(item, isSimple)
		console.log(typeof type, item, type)
	})
}

function dedupeArray(array, toString = false) {
	array = array.filter(function(item, position) {return array.indexOf(item) === position})
	if (toString) {return array.join(', ')}
	return array
}

function reduceVer(str, key) {
	// useragentdata: reduce precison by replacing insignificant version numbering
		// for better stability (but TBH useragents are not great) and also to negate
		// possible nonsense e.g. randomizing the minor versioning. notate change by using 'x'
	let parts = str.split('.'), newparts = [parts[0]]
	let value = parts[1]; if (undefined !== value) {newparts.push(value)}
	value = parts[2]
	if (undefined !== value) {value = '0' == value ? value : 'x'; newparts.push(value)}
	value = parts[3]
	if (undefined !== value) {value = '0' == value ? value : 'x'; newparts.push(value)}
	let newstr = newparts.join('.')
	//if (undefined !== key && newstr !== str) {log_debug(2, 'useragentdata_'+ key, str +' -> '+ newstr)}
	return newstr
}

function run_block(trace) {
	console.log(trace, 'blocking')
	log_perf(SECTG, 'isBlock','')
	isStop = true // prevent further code
	try {
		dom.tzpContent.style.display = 'none'
		dom.blockmsg.style.display = 'block'
		let msg = ''
		if ('iframe' == trace) {
			msg = 'i\'m in an iframe'
		} else if ('insecure' == trace) {
			msg = 'i\'m in an insecure context'
		} else if ('quirks' == trace) {
			msg = 'i\'m in quirks mode - try again'
		} else if (isGecko || !isAllowKnown) {
			msg = 'TZP requires gecko '+ isBlockMin +'+'
		} else if (isAllowKnown || isUndefined) {
			if (!isUndefined) {msg = 'update '+ isEngine} else {msg = 'TZP only supports '+ isEngineStr}
		}
		dom.blockmsg.innerHTML = "<center><br><span style='font-size: 14px;'><b>"+ (isGecko ? 'Gah.' : 'Aw, Snap!')
			+"<br><br>" + msg +'<b></span></center>'
	} catch(e) {}
}

function run_basic(str = 'basic') {
	isBasic = 'basic' == str || isUndefined
	// basic mode: colors: gecko only, let other engines have some color
	if (isGecko && 'basic' == str) {
		log_perf(SECTG, 'isBasic','')
		for (let i=1; i < 19; i++) {
			document.documentElement.style.setProperty('--test'+i, 'var(--txtbasic)')
			document.documentElement.style.setProperty('--bg'+i, 'var(--bg99)')
		}
		document.documentElement.style.setProperty('--testweight', 'normal')
		document.documentElement.style.setProperty('--bggood', 'none')
		document.documentElement.style.setProperty('--bgbad', 'none')
		document.body.style.setProperty('--testbad', 'var(--txtbasic)')
	}
	// basic/other modes: notation
	if (str.length) {
		if (isUndefined) {str = 'experimental'} else {str += ' mode'}
		let items = document.getElementsByClassName('nav-down')
		for (let i=0; i < items.length; i++) {
			// find '<a href' to end, prepend span
			// e.g. '<a href="#uad">▼</a>' -> '<span class="perf">notation</span><a href="#uad">▼</a>'
			let link = items[i].innerHTML
			link = link.slice(link.indexOf('<a href'), link.length)
			items[i].innerHTML = "<span class='perf'>"+ str +'</span> '+ link
		}
	}
}

function getElementProp(sect, id, name, pseudo = ':after') {
	// default none: https://www.w3.org/TR/CSS21/generate.html#content
		// ^ e.g. if css is blocked
	//console.log(sect, id, pseudo)
	try {
		let item = window.getComputedStyle(document.querySelector(id), pseudo).content
		if (runSI && !runSL) {item = 'none'} // don't error if runSL
		let typeCheck = typeFn(item, true)
		if ('string' !== typeCheck) {throw zErrType + typeCheck}
		item = item.replace(/"/g,'') // trim quote marks
		// screen(S) + window(D) + dpi(P:before) return none or ? when out of range
		if ('#S' == id || '#D' == id || '#P' == id) {
			if (':after' == pseudo && ' x ' == item.slice(0,3)) {item = item.slice(3)} // S/D remove leading ' x '
			if ('none' == item || '' == item) {item = '?'} // return consistent ? for out of range/blocked
		} else if ('#cssVS' == id) {
			if (':after' == pseudo && ' x ' == item.slice(0,3)) {item = item.slice(3)} // remove leading ' x '
		}
		// everything else should have a value: so "none" means css was blocked
		if ('none' == item) {throw zErrInvalid +"got 'none'"}
		// our css rules use "none " (trailing space) so we can detect when the css blocked
			// trim it for our return to compare to matchMedia
		if ('none ' == item) {item = 'none'} 
		// return numbers
		if ('string' === typeCheck && !Number.isNaN(item * 1)) {item = item * 1}
		return item
	} catch(e) {
		log_error(sect, name, e)
		return zErr
	}
}

function mini(str) {
	// https://stackoverflow.com/a/22429679
	const json = `${JSON.stringify(str)}`
	let len = json.length, hash = 0x811c9dc5
	for (let i=0; i < len; i++) {
		hash = Math.imul(31, hash) + json.charCodeAt(i) | 0
	}
	return ('0000000' + (hash >>> 0).toString(16)).slice(-8)
}

const promiseRaceFulfilled = async ({
	promise,
	responseType, // promise response type
	limit = 1000 // default ms to fulfill
}) => {
	// set up promise race
	const slowPromise = new Promise(resolve => setTimeout(resolve, limit))
	// await promise race status
	const response = await Promise.race([slowPromise, promise]) // fastest will win 
		.then(response => response instanceof responseType ? response : 'pending')
		.catch(error => 'rejected')
	return (
		response == 'rejected' || response == 'pending' ? undefined : response
	)
}

/*** GLOBAL ONCE ***/

function get_isArchArray(METRIC) {
	// note: servo doesn't do 32bit builds
	if (!isGecko && !isLadybird) {return}
	// ToDo: gecko array is browser bitness | open this up to all engines | need some 32bit browsers + 32bit platforms

	// on gecko at least, this value is limited by the browser bitness
		// FF110+ pref removed: error means 32bit
		// FYI: 32bit no longer supported for linux FF145+
	let t0 = nowFn(), value
	try {
		if (runSG) {foo++}
		let test = new ArrayBuffer(Math.pow(2,32)) // 4294967296
		isArchArray = 64
	} catch(e) {
		if ('RangeError: invalid array length' == e+'') {
			isArchArray = 32
		} else {
			log_error(3, 'architecture_array', e, isScope, true) // persist sect3
			isArchArray = zErr
		}
	}
	log_perf(SECTG, METRIC, t0,'', isArchArray)
}

function get_isArchString(METRIC) {
	//if (!isBlink) {return}
	// https://firefox-source-docs.mozilla.org/js/constraints.html
	// https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/length
		// In V8 (used by Chrome and Node), the maximum length is 2**29 - 24 (~1GiB). On 32-bit systems, the maximum length is 2**28 - 16 (~512MiB).
		// In Firefox, the maximum length is 2**30 - 2 (~2GiB). Before Firefox 65, the maximum length was 2**28 - 1 (~512MiB).
		// In Safari, the maximum length is 2**31 - 1 (~4GiB).

	// ToDo: test 32bit chrome on a) 64bit platform b) 32bit platform

	let t0 = nowFn()
	let oSizes = {
		0: 268435430, // 2**28 - 16 = 268435440 | baseline, just under
		1: 268435456, // 2**28: just over
		2: 536870912, // 2**29 - 24 = 536870888
		3: 1073741824, // 2**30 - 2 = 1073741822
	}
	// find highest key == true
		// e.g. FF should say { 0: true, 1: true, 2: true, 3: false } and we return 2GiB
		// we didn't aqctually test the upper limit and assume a natural progression
	let oSizeKey = {
		0: '512MiB', // '< 512MiB' expected to be true for all
		1: '1GiB', // '> 512MiB'
		2: '2GiB', // '> 1GiB'
		3: '4GiB', // '> 2GiB'
	}
	// expected errors: we'll learn more valid error hashes as we come across them
	let oErrs = {
		'blink': ['cc5986a4'], // RangeError: Invalid string length
		'gecko': ['e06bd848'], // RangeError: repeat count must be less than infinity and not overflow maximum string size
		'servo': ['e06bd848'], // servo same as gecko
		'ladybird': ['46775284'], // RangeError: repeat count must not overflow
	}
	let oData = {}
	try {
		for (const k of Object.keys(oSizes)) {
			let size = oSizes[k], value
			try {
				if (runSG) {foo++}
				let str = 'a'.repeat(size)
				value = true
			} catch(e) {
				let eHash = mini(e+''), isThrow = true
				if (undefined !== oErrs[isEngine]) {
					if (oErrs[isEngine].includes(eHash)) {isThrow = false}
				} else {
					// unknown/other engines
					// e.g. RangeError: string too long // Nordstjernen Web Browser
					log_debug(SECTG, METRIC +'_error', e+'', isScope, true) // persist
					if ('RangeError' == e.name) {isThrow = false}
				}
				if (isThrow) {throw e+''}
				value = false
			}
			oData[k] = value
		}
		// get upper value
		let max = -1
		for (const k of Object.keys(oData)) {if (true == oData[k]) {max = k}}
		if (max < 0) {isArchString = 'none'} else {isArchString = oSizeKey[max]}
		log_perf(SECTG, METRIC, t0,'', isArchString)
	} catch(err) {
		// if I catch or throw an error here, then it's unexpected
		log_error(3, 'architecture_string', err, isScope, true) // persist sect3
		isArchString = zErr
		log_perf(SECTG, METRIC, t0,'', isArchString)
	}
}

async function get_isArchWebGPU(METRIC) {
	if (!isGecko) {return}
	// FF152+ 1889639 32bit browser builds return null
	// return undefined, true, null or zErr

	// IDK if 32bit builds enable webgpu (when it rolls out)
	// FF portable does because it's 32/64bit AIO

	let t0 = nowFn()
	function exit(value) {
		isArchWebGPU = value
		log_perf(SECTG, METRIC, t0,'', isArchWebGPU)
	}
	if (undefined == navigator.gpu) {
		// dom.webgpu.enabled = false
		// note: toggling the pref requires a page reload to take effect
		exit('undefined')
	} else {
		await navigator.gpu.requestAdapter().then(a => {
			if (runSG) {foo++}
			if (null == a) {exit('null') // 32bit build including on 64bit platforms
			} else {exit(true)} // [object GPUAdapter]
		}).catch(function(err){
			log_error(3, 'architecture_webgpu', err, isScope, true) // persist sect3
			exit(zErr)
		})
	}
}

function get_isAutoplay(METRIC) {
	// https://developer.mozilla.org/en-US/docs/Web/API/Navigator/getAutoplayPolicy
	// get non-user-gesture values once
	let t0 = nowFn()
	try {
		if ('undefined' == typeof navigator.getAutoplayPolicy) {
			isAutoPlay = 'undefined'
		} else {
			let aTest, mTest
			let aPolicy = navigator.getAutoplayPolicy('audiocontext')
			try {
				if (runSG) {foo++}
				aTest = navigator.getAutoplayPolicy(dom.tzpAudio)
			} catch(e) {
				log_error(13, METRIC +'_audio', e, isScope, true) // persist sect13
				aTest = zErr
			}
			let mPolicy = navigator.getAutoplayPolicy('mediaelement')
			try {
				if (runSG) {bar++}
				mTest = navigator.getAutoplayPolicy(dom.tzpVideo)
			} catch(e) {
				log_error(13, METRIC +'_media', e, isScope, true) // persist sect13
				mTest = zErr
			}
			// combine
			isAutoPlay = (aPolicy === aTest ? aPolicy : aPolicy +', '+ aTest) +' | '+ (mPolicy === mTest ? mPolicy : mPolicy +', '+ mTest)
		}
	} catch(e) {
		isAutoPlay = zErr
		isAutoPlayError = log_error(13, METRIC, e, isScope, true) // persist sect13
	}
	log_perf(SECTG, 'isAutoPlay', t0,'', (isAutoPlay == zErr ? zErr : ''))
	return
}

const get_isBB = (METRIC) => new Promise(resolve => {
	if (!isGecko) {return resolve()}

	let t0 = nowFn(), isDone = false
	setTimeout(() => {
		if (!isDone) {
			log_error(3, METRIC, zErrTime, isScope, true) // persist sect3
			log_alert(SECTG, METRIC, zErrTime, isScope, true)
			log_perf(SECTG, METRIC, t0,'', zErrTime)
			resolve()
		}
	}, 150)

	let count = 0, expected = 1
	function exit(value, id) {
		count++
		if ('aboutTor' == id) {removeElementFn(id)}
		//console.log(`${count} of ${expected}: ${value}, ${id}`)
		// return on first true
		if (!isDone && true === value) {
			isDone = true
			//console.log('resolving after first success: test return no.', count, id)
			isBB = true
			if (id.includes('mullvad')) {isMB = true} else {isTB = true}
			// tidy notation
			if (isMB) {setNotationsBB(isMB)}
			log_perf(SECTG, METRIC, t0,'', (isMB ? 'mullvad': 'tor') +' browser | '+ id)
			resolve()
		}
		// otherwise if !isBB we exit false after expected number of test(s)
		if (!isBB && count == expected || zErr == value) {
			isDone = true
			log_perf(SECTG, METRIC, t0,'', (zErr == value ? zErr : false))
			resolve()
		}
	}
	// FF121+: 1855861
	const get_event = (el, id) => {
		el.onload = function() {exit(true, id)}
		el.onerror = function() {exit(false, id)}
	}
	if (!runSG) {
		try {
			// min ver is 128 now
			let list = [
				'content/torconnect/tor-connect.svg', // TB13.5
				'skin/icons/torbrowser.png', // TB14.5
				'skin/icons/mullvadbrowser.png', // MB14.5
			]
			expected = list.length
			list.forEach(function(image) {
				let parts = (image.slice(0,-4)).split('/')
				let id = parts[parts.length - 1]
				let el = new Image()
				el.src = 'chrome://global/' + image
				get_event(el, id)
			})
		} catch(e) {
			// catch any unexpected extension fuckery
			log_error(3, METRIC, e, isScope, true) // persist sect3
			log_alert(SECTG, METRIC, e.name, isScope, true)
			exit(zErr)
		}
	}
})

const get_isBrave = (METRIC) => new Promise(resolve => {
	if (!isBlink) return resolve()

	let t0 = nowFn()
	function exit(value = false) {
		log_perf(SECTG, METRIC, t0, '', value)
		return resolve()
	}
	try {
		// first determine isBrave
			// keeping in mind that extensions etc could mess with these
		if ('object' == typeof opr) return resolve() // opera
		// navigator
			// the position in nav shows it hasn't been tampered with IIUIC as any fake entry
			// would be added after the constructor || there are ~70+ keys and brave is ~12th
		isBrave = 'brave' in navigator &&
			Object.getPrototypeOf(navigator.brave).constructor.name == 'Brave' &&
			navigator.brave.isBrave.toString() == 'function isBrave() { [native code] }' &&
			'brave' in navigator ? Object.keys(Object.getOwnPropertyDescriptors(Navigator.prototype)).indexOf("brave") < 20 : false
		// if isBrave, cool .... if not then you might have removed the key and I can't directly detect that

		Promise.all([
			// agentdata: retuns 'skipped' if already isBrave else eats 15ms perf :=( all those poor chrome users :sadtrombone:
			get_agent_data('', false)
		]).then(function(res){
			// harden isBrave
			if (!isBrave) {
				// additional isBrave (with and w/o shields)
					// catches extensions like "Brave Detection Block"
				try {
					let data = res[0]
					if ('object' == typeof data) {
						// screen positions are 0 || weak but might weed out some false positives
						// connection is undefined
						let isBraveScreen = (0 == screen.availLeft && 0 == screen.availTop)
						let isBraveConnection = undefined == navigator.connection
						if (isBraveScreen && isBraveConnection) {
							if (undefined !== data.brands.Brave && undefined !== data.fullVersionList.Brave) {
								isBrave = true
								log_debug(SECTG, METRIC, 'navigator: false | userAgentData: true', isScope, true) // persist
							}
						}
					}
					// storage is 2GiB and doesn't match webkit storage = too slow
				} catch(e) {
					log_debug(SECTG, METRIC +'_userAgentData', e+'', isScope, true) // persist
				}
			}

			// isBraveSmart
				// toggling shields forces a page reload: we only need calculate this once
				// the perf from below is negliable: the problem is most brave keys are dependent on
				// platform and/or are affected by fullscreen (window/screen), or being enabled (pdf),
				// or not empty (voices). Only keyboard seems consistent.
			// we will check all keys regardless of isBrave to help catch more sophisticated "brave detector"
				// fuckery, and even if/when not used they are always good to debug

			// QUICK
			// 1. null keyboard: android no shields returns size 0 mapped keys
			let isBraveKeyboard = 'object' == typeof navigator.keyboard && 'null' == navigator.keyboard +''

			// 2. tiny chrome
				// even in FS or FSElement, never changes even with zoom
				// note: FSElement isn't relevant as it exits if reloading as it requires user actions
				// note: on android we force inner min-width which can > outer = negative diff = throws error
					// android isn't spoofed anyway, so we'll ignore it like the other window/screen metrics
			let isBraveChrome = isDesktop ? false : zNA
			let x, y
			if (isDesktop) {
				try {
					x = window.outerWidth - window.innerWidth
					y = window.outerHeight - window.innerHeight
					// throw if anything isn't a number or is less than 0
					if (isNaN(x) || isNaN(y) || x < 0 || y < 0) {throw zErr}
					isBraveChrome = x < 10 && y < 10
					// clean up at least one false positive (noting that two random 0's are possible)
					if (0 == x && 0 == y) {
						if (window.matchMedia('(display-mode:fullscreen)').matches) {isBraveChrome = false}
					}
				} catch(e) {
					isBraveChrome = zErr
				}
			}

			// 3. tiny window positions
			let isBraveWindow = isDesktop ? false : zNA
			if (isDesktop) {
				try {
					x = window.screenX
					y = window.screenY
					// throw if anything isn't a number or is less than 0
					if (isNaN(x) || isNaN(y) || x < 0 || y < 0) {throw zErr}
					isBraveWindow = x < 10 && y < 10
					// clean up at least one false positive (noting that two random 0's are possible)
					if (0 == x && 0 == y) {
						if (window.matchMedia('(display-mode:fullscreen)').matches) {isBraveWindow = false}
					}
				} catch(e) {
					isBraveWindow = zErr
				}
			}

			// 4. plugins: brave specific gibberish (if pdf enabled)
			let isBravePDF = false
			let oPDF = {}
			try {
				let obj = navigator.plugins
				if ('object' !== typeFn(obj, true) || '[object PluginArray]' !== obj +'') {throw zErr}
				let cyclicTest = mini(obj) // TypeError: cyclic object
				if (obj.length > 5) {
					// brave _adds_ 1 to 3 items, so if < 6 then it can't be
					// we want to ignore these
					let aExpected = [
						"PDF Viewer: internal-pdf-viewer: Portable Document Format",
						"Chrome PDF Viewer: internal-pdf-viewer: Portable Document Format",
						"Chromium PDF Viewer: internal-pdf-viewer: Portable Document Format",
						"Microsoft Edge PDF Viewer: internal-pdf-viewer: Portable Document Format",
						"WebKit built-in PDF: internal-pdf-viewer: Portable Document Format"
					]
					let aUnexpected = []
					for (let i=0; i < obj.length; i++) {
						let str = obj[i].name + (obj[i].filename == '' ? ': * ' : ': '+ obj[i].filename)
							+ (obj[i].description == '' ? ': *' : ': '+ obj[i].description)
						if (!aExpected.includes(str)) {aUnexpected.push(str)}
					}
					// we can check the unexpected for any of two tell-tale patterns, but since it only
						// adds 1 to 3, we only _know_ that we'll get _at least_ one, just not which_ one
					// the first is the name comes from a finite list of possibilities
						// 3 parts, each picked at random from a list and joined
					// the second is this pattern
						// "aZMOPuXT: qdWTwBAIjRnTRQnb: WyhQIMtePHDBnyCJMtWyhYrdWTw3j47d",   8, 16, 32
						// "4k5k5cO:  BMteXyhQQv268mb:  FCgYzCBn6dt15FCo7GDJEKFpct9mbse",    7, 15, 31
					let knownNames = [], aDetected = [], aUnknown = []
					let oParts = {
						1: ['Chrome','Chromium','Brave','Web','Browser','OpenSource','Online','JavaScript','WebKit','Web-Kit','WK',''],
						2: ['PDF','Portable Document Format','portable-document-format','document','doc','PDF and PS','com.adobe.pdf',''],
						3: ['Viewer','Renderer','Display','Plugin','plug-in','plug in','extension',''],
					}
					oParts[1].forEach(function(a) {
						oParts[2].forEach(function(b) {
							oParts[3].forEach(function(c) {
								let abc = a +' '+ b +' '+ c
								abc = abc.replace(/  +/g,' ')
								knownNames.push(abc.trim())
							})
						})
					})
					aUnexpected.forEach(function(p) {
						let parts = p.split(':')
						let name = parts[0].trim(), file = parts[1].trim(), desc = parts[2].trim()
						if (knownNames.includes(name)) {
							aDetected.push(p)
						} else {
							let isOne = name.length > 5 && name.length < 10 && !name.includes(' ')
							let isTwo = file.length > 13 && file.length < 18 && !file.includes(' ')
							let isThree = desc.length > 30 && desc.length < 34 && !desc.includes(' ')
							if (isOne && isTwo && isThree) {
								aDetected.push(p)
							} else {
								aUnknown.push(p)
							}
						}
					})
					if (aDetected.length) {
						oPDF = {'detected': aDetected}
						if (aDetected.length !== aUnexpected.length) {oPDF['unexpected'] = aUnexpected}
						isBravePDF = true
					}
					//log_debug(SECTG, METRIC +'_pdf', oPDF, isScope, true) // persist
				} else {
					if (!obj.length) {isBravePDF = zNA}
				}
			} catch(e) {
				isBravePDF = zErr
			}

			// 5. languages is limited to one | lots of false postives to be sure
			let isBraveLanguage = false
			try {isBraveLanguage = 1 == navigator.languages.length} catch(e) {isBraveLanguage = zErr}

			// 6. webgl
				// 20+ ms but bolsters android checks where a lot of checks don't apply
			let isBraveWebGL = false
			try {
				let	context = document.createElement('canvas').getContext('webgl')
				let extensions = context.getSupportedExtensions()
				let lastItem = extensions[extensions.length - 1]
				if ('EXT_' == lastItem.slice(0,4)) {
					let aMiddle = ['blend','circle','draw','expanded','polygon','texture','triangle'],
						aEnd = ['blender','compressor','sampler'],
						parts = lastItem.split('_')
					if (aMiddle.includes(parts[1]) && aEnd.includes(parts[2])) {
						isBraveWebGL = true
					}
				}
			} catch (e) {
				isBraveWebGL = zErr
			}

			/* not worth it: are either
				// slow/very-slow, problematic, or desktop only using common sizes
				// at best they would only be good to perhaps rule out isBraveSmart
			// screen steps into first of one of seven stepped sizes
			let isBraveScreen = 'TBA'
			// available screen matches screen
				// isBraveScreen must be true for this to be true: i.e correct size
			let isBraveAvailable = 'TBA'
			// slow
				// screen matchmedia/css matches outer (whilst it lasts)
			// problematic
				// canvas: even a 'Brave' canvas FP (%, shift range etc) could be non-Brave (ext, another fork)
			// very slow (voices not guaranteed in a timely manner)
				// fake voice at end mirroring first voice with specific random name (if voices not empty)
			//*/

			// harden isBrave
			let oBrave = {
				'_total': 0,
				'chrome': isBraveChrome,
				'keyboard': isBraveKeyboard, // 3
				'languages': isBraveLanguage,
				'pdf': isBravePDF, // 7
				'pdf_check': oPDF,
				'webgl': isBraveWebGL, // 7
				'window': isBraveWindow,
			}
			let countBrave = 0
			for (const k of Object.keys(oBrave)) {
				if (true == oBrave[k]) {
					// pdf + webgl (7) are very distinctive | keyboard (3) is unusual (maybe similar to extensions)
					// and the rest (1) could be commonly spoofed
					let x = ('pdf' == k || 'webgl' == k) ? 7 : ('keyboard' == k ? 3 : 1)
					countBrave = countBrave + x
				}
			}
			oBrave['_total'] = countBrave
			// if you weren't before, you are now
				// a little lax, overengineered and probably not worth it
				// allows for some wriggle room e.g. extension interference +/or regression
				// all this to catch a possible tiny few users trying to hide brave
			if (!isBrave) {
				// android: 7 or higher
					// e.g. webgl(7) or pdf(7 if enabled)
					// the rest are not realiable/used or enough
				// desktop: 12 or higher
					// e.g. pdf(7)/webgl(7) + keyboard(3) + 2 others (1 each)
				let min = isDesktop ? 11 : 6
				if (countBrave > min) {isBrave = true}
			}

			// if isBrave
			if (isBrave) {
				if (true !== isBravePDF) {delete oBrave['pdf_check']}
				log_debug(SECTG, METRIC +'Shields', oBrave, isScope, true)
				// calculate isBraveSmart
					// not all brave's protections need isBraveSmart to counter them, but some do
					// we are already isBrave - so anything distinctively brave shields is enough

				if (isBraveKeyboard || isBravePDF || isBraveWebGL) {
					isBraveSmart = isBrave
					// add some control _where_ we ignore fonts
					// linux is not protected and android needs testing first
					if ('windows' == isOS || 'mac' == isOS) {isBraveFont = true}
				}
			}
			// tada!
			exit(isBrave + (isBrave ? ' | '+ isBraveSmart : ''))
		})
	} catch(e) {
		log_error(3, METRIC, e, isScope, true) // persist sect3
		exit(zErr)
	}
})

function get_isDevices() {
	isDevices = undefined
	let t0 = nowFn()
	try {
		if (undefined == navigator.mediaDevices) {return}
		if (runSG) {foo++}
		navigator.mediaDevices.enumerateDevices().then(function(devices) {
			isDevices = devices
			if (gLoad) {log_perf(SECTG, 'isDevices', t0,'', nowFn())}
		}
	)} catch(e) {
		if (gLoad) {log_perf(SECTG, 'isDevices', t0,'', zErr)}
	}
}

function get_isEngine(METRIC) {
	if (isGecko) {return}
	let t0 = nowFn(), aCounts = []
	try {
		let oEngines = {
			blink: [
				'number' === typeof TEMPORARY,
				'number' === typeof PERSISTENT,
				'object' === typeof onappinstalled,
				'object' === typeof onbeforeinstallprompt,
				'function' === typeof webkitResolveLocalFileSystemURL,
			],
			webkit: [
				'object' === typeof browser,
				'object' === typeof safari,
				'function' === typeof webkitConvertPointFromNodeToPage,
				'function' === typeof webkitCancelRequestAnimationFrame,
				'object' === typeof webkitIndexedDB,
			],
			edgeHTML: [
				'function' === typeof clearImmediate,
				'function' === typeof msWriteProfilerMark,
				'object' === typeof oncompassneedscalibration,
				'object' === typeof onmsgesturechange,
				'object' === typeof onmsinertiastart,
				'object' === typeof onreadystatechange,
				'function' === typeof setImmediate,
			],
			// add all known engine names here
			servo: [],
			gecko: [],
			ladybird: [],
		}
		// array engine matches, so subsequent results doesn't override prev
		let aEngine = [], aAllowed = [], sumTrue, oPartial = {}
		for (const k of Object.keys(oEngines).sort()) {
			aAllowed.push(k)
			let len = oEngines[k].length
			if (len > 0) {
				let sum = oEngines[k].reduce((prev, current) => prev + current, 0)
				if (sum > (len/2)) {
					sumTrue = sum
					aEngine.push(k)
				}
				aCounts.push('<span class="good">'+ k.slice(0,1).toUpperCase() +':</span> '+ sum +'/'+ len)
				// record partial matches
				if (sum > 0 && sum !== len) {oPartial[k] = sum +'/'+ len}
			}
		}
		aAllowed.sort()
		isEngineStr = aAllowed.join(', ')
		if (aAllowed.length > 1) {
			isEngineStr = ' and '+ aAllowed[aAllowed.length - 1]
			aAllowed = aAllowed.slice(0,-1)
			isEngineStr = aAllowed.join(', ') + isEngineStr
		}
		if (aEngine.length == 1) {
			isEngine = aEngine[0] // valid one result
		}
		// servo: easiest way to check for servo is it's not isGecko but has a lot of moz css properties
		try {
			// get all properties
			let cssStyleDeclaration = ((new DOMParser).parseFromString('', 'text/html')).body.style
			let prototype = Object.getPrototypeOf(cssStyleDeclaration)
			let	aKeys = Object.getOwnPropertyNames(prototype)
			// last checked Sept 2026 servo had 24 camelcase moz items
			let aMoz = ['MozAnimation','MozAnimationDelay','MozAnimationDirection','MozAnimationDuration',
				'MozAnimationFillMode','MozAnimationIterationCount','MozAnimationName','MozAnimationPlayState',
				'MozAnimationTimingFunction','MozBackfaceVisibility','MozBorderImage','MozBoxSizing',
				'MozFontFeatureSettings','MozFontLanguageOverride','MozPerspective','MozPerspectiveOrigin',
				'MozTransform','MozTransformOrigin','MozTransformStyle','MozTransition','MozTransitionDelay',
				'MozTransitionDuration','MozTransitionProperty','MozTransitionTimingFunction'
			]
			let sum = aKeys.filter(x => aMoz.includes(x)).length, len = aMoz.length
			aCounts.push('<span class="good">S:</span> '+ sum +'/'+ len)
			if ('undefined' == isEngine) {
				if (sum/len > 0.5) {isServo = true; isEngine = 'servo'}
			}
			// record partial matches
			if (sum > 0 && sum !== len) {oPartial['servo'] = sum +'/'+ len}
		} catch(e) {}
		// ladybird 2026.53 Dec 2026 windows | gecko: 0/9 | b: 0/5 e: 0/7 s: 0/24 w: 0/5
			// easiest way here is to check for distinct errors
		try {
			let aErrorTests = [
				['alert(")', 'Unterminated string literal (line: 2, column: 7)'],
				['const a;a.b', 'Missing initializer in declaration (line: 2, column: 8)'],
				['const a=1; const a=2;', 'Identifier \'a\' already declared (line: 2, column: 18)'],
				['BigInt(1e308)+1', 'Cannot use addition operator with BigInt and other type'],
				['BigInt(1e309)', 'Cannot convert non-integral number to BigInt'],
				['null.a', 'Cannot access property "a" on null object'],
				['(1).toString(1000)', 'Radix must be an integer no less than 2, and no greater than 36'],
				['[...undefined].length', 'ToObject on null or undefined'],
			]
			let sum = 0, len = aErrorTests.length
			for (let i = 0; i < len; i++) {
				try {new Function(aErrorTests[i][0])()} catch (err) {if (err.message == aErrorTests[i][1]) {sum++}}
			}
			aCounts.push('<span class="good">L:</span> '+ sum +'/'+ len)
			if ('undefined' == isEngine) {
				if (sum/len > 0.5) {isLadybird = true; isEngine = 'ladybird'}
			}
			// record partial matches
			if (sum > 0 && sum !== len) {oPartial['ladybird'] = sum +'/'+ len}
		} catch(e) {}

		// set isUndefined else check minimum
		if ('undefined' == isEngine) {
			isUndefined = true
			if (isAllowUndefined) {isEngineBlocked = false}
		} else {
			// if engine is defined, alert if partial matches
			if (Object.keys(oPartial).length) {
				log_alert(SECTG, METRIC +'_partial_matches', oPartial, isScope, true)
			}

			// approved engine detected, if not enforcing min, disable block
			isEngineBlocked = isAllowKnownMin
			// if enforcing min, check
			if (isAllowKnownMin) {
				try {
					if ('blink' == isEngine) {
						// https://developer.chrome.com/release-notes/
						isBlink = true
						// 109 is the last version supported on win7
						//if ('function' == typeof(Map.groupBy)) {isEngineBlocked = false} // 117 2023-Sept
						//if ('function' == typeof(Document.parseHTMLUnsafe)) {isEngineBlocked = false} // 124 2024-Apr
						//if ('function' == typeof(Intl.DurationFormat)) {isEngineBlocked = false} // 129 2024-Sep
						if ('function' == typeof(Math.sumPrecise)) {isEngineBlocked = false} // 147 2026-Apr
					} else if ('webkit' == isEngine) {
						// https://webkit.org/ e.g. https://webkit.org/blog/15865/webkit-features-in-safari-18-0/
						isWebkit = true
						// https://en.wikipedia.org/wiki/Safari_(web_browser)#Version_compatibility
						// 15.6.1 2022-Aug = last version supported on macOS 10.15?
						//if ('function' == typeof(Intl.DurationFormat)) {isEngineBlocked = false} // 16.4 2023-Mar -> macOS 11 Big Sur+ (2020)
						//if ('function' == typeof(Map.groupBy)) {isEngineBlocked = false} // 17.4 2024-Mar -> macOS 12 Monterey+ (2021)
						if ('function' == typeof(URL.parse)) {isEngineBlocked = false} // 18.0 2024-Sept -> macOS 13 Ventura+ (2022)
					} else {
						// we have no min check to run, so allow
						isEngineBlocked = false
					}
				} catch(e) {}
			}
		}
	} catch(e) {}
	aCounts.sort()
	log_perf(SECTG, METRIC, t0,'', isEngine +' | '+ aCounts.join(' '))
}

const get_isFileSystem = (METRIC, isWarmup = false) => new Promise(resolve => {
	// meta: 1748667
	// note: pref change (dom.fs.enabled) requires new reload: so we can run once
	let t0 = nowFn()
	function exit(value) {
		if (!isWarmup) {
			isFileSystem = value
			log_perf(SECTG, METRIC, t0,'', value)
		}
		return resolve()
	}
	if (navigator.storage == undefined || 'function' !== typeof navigator.storage.getDirectory) {
		exit(zD)
	}
	Promise.all([
		navigator.storage.getDirectory()
	]).then(function(){
		exit(zE)
	})
	.catch(function(e){
		isFileSystemError = e+''
		exit(zErr)
	})
})

const get_isFontDelay = () => new Promise(resolve => {
	if (!isBB || !isGecko || 'android' == isOS) {return resolve()}

	//if ('windows' !== isOS && 'mac' !== isOS) {return resolve()}
		// ^ linux shouldn't have any delay since it's dets the font dir as system font dir?
		// ^ but for now lets treat all desktop as suspect and force TB tro address this perf cliff
	// BB: font.vis + bundled fonts
		// very slow to async fallback | on linux the bundled fonts IS the system font dir and is not affected
		// not the case when using font.system.whitelist | we should see if we can get this fixed upstream
	// currently only nightly uses font.vis but could change at any time and is not version specific
		// detect if we need a delay by testing if fontface is working

	isFontDelay = true // BB default delay in case of errors/fuckery
	Promise.all([
		get_fonts_faces('','', ['Arial','Courier','Times New Roman']), // all are allowed + expected in windows/mac
	]).then(function(res){
		// either 'error', 'none' or an array of detected fonts
		//console.log(res[0])
		if ('none' == res[0]) {isFontDelay = false} // only remove delay if 'none': errors/detected-fonts = force a delay
		return resolve()
	})
})

function get_isGecko(METRIC) {
	// servo is 0/7
	let t0 = nowFn(), value
	try {
		let list = [
			[DataTransfer, 'DataTransfer', 'mozSourceNode'],
			[Document, 'Document', 'mozFullScreen'],
			[HTMLCanvasElement, 'HTMLCanvasElement', 'mozPrintCallback'],
			[HTMLElement, 'HTMLElement', 'onmozfullscreenerror'],
			[HTMLVideoElement, 'HTMLVideoElement', 'mozDecodedFrames'],
			[Screen, 'Screen', 'mozOrientation'], // 1325110: mozOrientation slated for deprecation
			[SVGElement, 'SVGElement', 'onmozfullscreenchange']
		]
		// not defined errors on servo
		try {list.push([IDBIndex, 'IDBIndex', 'mozGetAllKeys'])} catch(e){}
		try {list.push([IDBObjectStore, 'IDBObjectStore', 'mozGetAll'])} catch(e){}
		// enumerate
		let obj, prop, aNo = []
		list.forEach(function(array) {
			obj = array[0]
			prop = array[2]
			if ('function' === typeof obj
				&& ('object' === typeof Object.getOwnPropertyDescriptor(obj.prototype, prop))) {
			} else {
				aNo.push(array[1])
			}
		})
		let found = (list.length - aNo.length)
		if (found > 5) {
			isGecko = true
			isEngine = 'gecko'
			// alert if any gecko checks fail
			if (aNo.length) {log_alert(SECTG, METRIC, aNo.join(', '), isScope, true)}
		}
		value = isGecko +' | '+ found +'/'+ list.length
	} catch(e) {
		log_alert(SECTG, METRIC, e+'', isScope, true)
		value = zErr
	}
	log_perf(SECTG, METRIC, t0,'', value)

	Promise.all([
		get_isIonJIT('isIonJIT'),
	]).then(function(){
		return
	})
}

const get_isIonJIT = (METRIC) => new Promise(resolve => {
	let is113 = CanvasRenderingContext2D.prototype.hasOwnProperty('reset')
	if (!isGecko || !is113) {return resolve()}

	// this is unstable on my android
		// e.g. page load = true (correct), then pull to refresh  = false
		// for android we will test and display the results but record zNA

	let t0 = nowFn()
	// javascript.options.ion | javascript.options.baselinejit
	// Note: both these prefs require a restart to take efect, so memorize

	// test1 FF113-159 | test2 FF143+
	// if both prefs are true, we return true (~0.5ms)
	// if either or both prefs are false, returns false
		// if baselinejit is false = 4.5ms (test1) and 2ms (test2)

	function exit(value) {
		isIonJIT = value
		log_perf(SECTG, METRIC, t0,'', isIonJIT)
		return resolve()
	}
	try {
		if (runSG) {foo++}
		// we'll split on version 144 as it's fast and reliable (no-prefs/not-a-date etc)
		if (undefined == window.CSS2Properties) {
			// 2078762 FF144+
			function mul(x, y, active) {return active ? x * y : 1}
			for (let i = 0; i < 10000; i++) mul(3, 5, true)
			function caller(active) {return mul(0, -5, active)}
			for (let i = 0; i < 10000; i++) caller(false)
			const actual = caller(true) // -0
			let x = !Object.is(actual, -0)
			exit(x)
		} else {
			// 2078745 FF113-159
			function f(arr, c1, c2) {
				let d = c1 ? 1 : -0
				let a = arr[d], r = 0
				if (c2) {r = d * 1}
				return r
			}
			var arr = [10, 20, 30]
			for (let i = 0; i < 200; i++) {f(arr, false, false)}
			for (let i = 0; i < 20000; i++) {
				f(arr, true, true)
				f(arr, false, false)
			}
			var r = f(arr, false, true)
			let x = !Object.is(r, -0)
			exit(x)
		}
	} catch(e) {
		exit(log_error(18, 'ion_jit', e, isScope, true)) // persist sect18
	}
})

function get_isPointerRawUpdate(event) {
	let value = 'undefined'
	try {
		if (event.getCoalescedEvents && event.getCoalescedEvents().length > 1) {
			//console.log("Coalesced events:", event.getCoalescedEvents());
		} else {
			value = {'persistentDeviceId': event.persistentDeviceId, 'pointerType': event.pointerType}
		}
	} catch(e) {
		value = zErr
	}
	isPointerRawUpdate = value
}

const get_isOS = (METRIC) => new Promise(resolve => {
	let t0 = nowFn()

	function exit(value) {
		isOS = value
		isDesktop = 'android' !== isOS
		dom.tzpResource.style.backgroundImage = "url('chrome://branding/content/"
			+ (isDesktop ? '' : 'fav') +"icon64.png')" // set icon
		log_perf(SECTG, METRIC, t0, '', isOS +'')
		if (undefined == isOS) {
			// for now only alert isGecko
			if (isGecko) {
				isOSErr = log_error(3, 'platform_os', zErrType +'undefined', isScope, true) // persist sect3
				log_alert(SECTG, METRIC, "undefined", isScope, true)
			}
		}
		oOS['9_outcome'] = value +''
		log_debug(SECTG, METRIC +'_check', oOS, isScope, true)
		return resolve()
	}

	// 1. widget font: windows/mac
	function trywidget(m = '1_widget') {
		try {
			if (runSG) {foo++}
			let aIgnore = [
				'cursive','emoji','fangsong','fantasy','math','monospace','none','sans-serif',
				'serif','system-ui','ui-monospace','ui-rounded','ui-serif','undefined'
			]
			let font = getComputedStyle(dom.tzpbutton).getPropertyValue('font-family')
			let typeCheck = typeFn(font)
			if ('string' !== typeCheck) {
				throw zErrType + typeCheck
			} else if (aIgnore.includes(font)) {
				throw font
			} else {
				oOS[m] = font
				if (isGecko) {
					// button
					if (font.slice(0,12) == "MS Shell Dlg") {exit('windows')
					} else if (font == '-apple-system') {exit('mac')
					} else {throw font}
				} else {
				// mac webkit
					// search and select return -apple-system
					// mozfonts (e.g. mozbutton) return webkit-standard
					// status-bar returns -apple-status-bar
					// menu returns -apple-menu
					throw font
				}
			}
		} catch(e) {
			oOS[m] = e+''
			tryfonts()
		}
	}
	// 2: fonts
	function tryfonts(m = '2_fonts') {
		// check doc fonts
		let fntEnabled = false
		try {
			if (runSG) {foo++}
			let fntQuote = '\"test font name\"', fntNoQuote = 'test font name'
			// we allow both because extensions may strip or add quotes but that doesn't mean doc fonts are blocked
			let fntOK = [fntNoQuote, fntQuote]
			//dom.tzpDocFont.style.fontFamily = fntTest
			let font = getComputedStyle(dom.tzpDocFont).getPropertyValue('font-family')
			fntEnabled = fntOK.includes(font)
			if (!fntEnabled) {
				oOS[m] = 'document fonts disabled'
				trysomethingelse()
				return
			}
		} catch(e) {
			oOS[m] = e+''
			trysomethingelse()
			return
		}

		// check fonts
		get_fonts_size(false).then(res => {
			if ('object' == typeFn(res, true)) {
				isFontsUsable = true // not an error
				let aDetected = [], found
				for (const k of Object.keys(res)) {aDetected.push(k)}
				oOS[m] = aDetected.length ? aDetected : 'none'
				if (isGecko) {
					found = aDetected.length ? aDetected[0] : 'none'
					oOS[m] = found
					if (aDetected.length == 1) {
						if (found == 'MS Shell Dlg \\32') {exit('windows')
						} else if (found == '-apple-system') {exit('mac')
						} else if (found == 'Dancing Script') {	exit('android')
						} else {
							trysomethingelse()
						}
					} else if ('none' == found) {
						exit('linux')
					} else {
						trysomethingelse()
					}
				} else {
					// if we detected the fake font then ignore
					//aDetected.push('--00'+ rnd_string()) // test
					let aFake = aDetected.filter(x => !fntMaster.platform.all.includes(x)) 
					if (aFake.length) {trysomethingelse(); return}
					// get counts
					let aWindows = aDetected.filter(x => fntMaster.platform.windows.includes(x)),
						aMac = aDetected.filter(x => fntMaster.platform.mac.includes(x)),
						aAndroid = aDetected.filter(x => fntMaster.platform.android.includes(x))
					let intW = aWindows.length, intM = aMac.length, intA = aAndroid.length
					//console.log(aWindows, intW, aMac, intM, aAndroid, intA)
					if (intW > 0 && (intM + intA == 0)) {
						exit('windows')
					} else if (intM > 0 && (intW + intA == 0)) {
						// hmm I don't have iOS, not sure what that returns
						// so let's wrap this in a basic mobile check
						if (!HTMLInputElement.prototype.hasOwnProperty('capture')) {
							exit('mac')
						} else {
							trysomethingelse()
						}
					} else {
						// blink droid seems broken (mayhbe it always was)
						// fontdebug PoC can't even detect Roboto or Dancing Script
						// so we always end up as linux
						// going to need other ways to determine linux/android
						trysomethingelse()
					}
				}
			} else {
				oOS[m] = res +''
				trysomethingelse()
			}
		})
	}

	// now what
	function trysomethingelse() {
		let mobileCount = 0, test

		// 3. HTMLInputElement.capture is mobile only
			// https://developer.mozilla.org/en-US/docs/Web/API/HTMLInputElement/capture
		let m = '3_HTMLInputElement.capture'
		let isEssential = false
		try {
			test = HTMLInputElement.prototype.hasOwnProperty('capture')
			oOS[m] = test
			if (true == test) {mobileCount++; isEssential = true}
		} catch(e) {
			oOS[m] = e+''
		}
		// 4: dynamic urlbar
			// diff svh and lvh. note: browsers may have settings for dynamic urlbar or enforce
			// it on or off, and extensions might tamper with it; at best we can only use if we have a diff
		m = '4_dynamic_urlbar'
		try {
			let aList = ['L','S'], data = {'H': ''}
			aList.forEach(function(k) {data[k] = dom['tzp'+ k +'V'].offsetHeight})
			test = Math.abs(data['L'] - data['S'])
			// do prompts affect this?
			if (test > 20) {mobileCount++; isEssential = true} // allow some wriggle room?
			test += ' ('+ data['L'] +' - '+ data['S'] +')'
			oOS[m] = test 
		} catch(e) {
			oOS[m] = e+''
		}
		// 5: ontypechange in navigator.connection
			// exists in gecko desktop with dom.netinfo.enabled
			// NetworkInformation never added to safari
		if (isBlink) {
			m = '5_connection.ontypechange'
			try {
				test = zNA
				if (undefined !== navigator.connection) {
					test = typeof navigator.connection.ontypechange
					mobileCount++
				}
				oOS[m] = test+''
			} catch(e) {
				oOS[m] = e+''
			}
		}
		// ? keyboard map size = 0 is a strong indicator (if enabled e.g. brave shields disables these)

		// mobile
			// until we have more tests, using mobileCount isn't feasible: network is useless, but collect for now
			// e.g. network disabled (e.g. brave), dynamic urlbar off (settings) means min count == 1
				// but if that one item was network spoofed on desktop then it's no good. So we need to weight the
				// other two and at this point if either we're good ... until we get more tests
		if (isEssential) {
			if (isBlink) {exit('android'); return
			} else if (isWebkit) {exit('iOS'); return}
		} else {
			if (isFontsUsable) {
				exit('linux')
			} else {
				exit()
			}
		}
	}

	let oOS = {}
	let isFontsUsable = false
	set_fntList_mini()
	trywidget()
})

const get_isRecursion = (runNo) => new Promise(resolve => {
	// 2nd test is more accurate/stable
	const METRIC = "isRecursion"
	let t0 = nowFn()
	let level = 0
	function recurse() {level++; recurse()}
	try {recurse()} catch(e) {}
	level = 0
	try {
		recurse()
	} catch(e) {
		let stacklen = e.stack.toString().length
		// display value
		isRecursion = [level +" [stack length: "+ stacklen +']']
		if (undefined == runNo) {
			log_perf(SECTG, METRIC, t0, "", isRecursion.join())
		}
		// metric values: only collect level
			// https://github.com/arkenfox/user.js/issues/1789: round down to 1000's
		isRecursion.push(Math.floor(level/1000))
		return resolve()
	}
})

function get_isStylesheet(end = 7680, start = 200) {
	// currently the ranges for both screen (min-device-*) and
	// inner (min-*) are 400-2560 and the two css files total almost 500kb
	let t0 = nowFn(), state = start +'-'+ end, METRIC = 'isStylesheet'
	try {
		const style = document.createElement('style')
		style.type = 'text/css'
		let rules = []
		function add_blank(i) {
			rules.push("@media (min-device-width:"+ i +"px){#S:before{content:'';}}")
			rules.push("@media (min-device-height:"+ i +"px){#S:after{content:'';}}")
			rules.push("@media (min-width:"+ i +"px){#D:before{content:'';}}")
			rules.push("@media (min-height:"+ i +"px){#D:after{content:'';}}")
		}
		add_blank(start - 1)
		for (let i= start; i <= end; i++) {
			rules.push("@media (min-device-width:"+ i +"px){#S:before{content:'" + i +"';}}")
			rules.push("@media (min-device-height:"+ i +"px){#S:after{content:' x " + i +"';}}")
			rules.push("@media (min-width:"+ i +"px){#D:before{content:'" + i +"';}}")
			rules.push("@media (min-height:"+ i +"px){#D:after{content:' x " + i +"';}}")
		}
		add_blank(end + 1)
		style.appendChild(document.createTextNode(rules.join(' ')))
		document.head.appendChild(style)
		isStylesheet = state
	} catch(e) {
		state = zErr
		log_error(SECTG, METRIC, e, isScope, true)
	}
	// ~65ms for 7680 (8k) cold | reload ~15ms
		// some/most of this time is spent awaiting more js files anyway
	log_perf(SECTG, METRIC, t0, '', state)
	return
}

const get_isSystemFont = () => new Promise(resolve => {
	//if (!isGecko) {return resolve()}
	let t0 = nowFn()
	function exit(value) {
		log_perf(SECTG, 'isSystemFont', t0,'', value)
		return resolve()
	}
	let aMoz = [
		// -moz seem to always be the same
		'-moz-bullet-font','-moz-button','-moz-button-group','-moz-desktop','-moz-dialog','-moz-document',
		'-moz-field','-moz-info','-moz-list','-moz-message-bar','-moz-pull-down-menu','-moz-window','-moz-workspace',
	]
	let aNonMoz = [
		// in gecko non -moz seem to always be the same: mac might differ  I seem to recall this
			// in the past - anyway we grab the first of each e.g. caption + menu differ in blink (windows)
		'caption','icon','menu','message-box','small-caption','status-bar',
	]
	// first aFont per computed family
		// add '-default-font' (alphabetically first) so it's easy to see what it pairs with in baseFonts
	let aFonts = ['-default-font']
	if (isGecko) {aFonts = aFonts.concat(aMoz)}
	aFonts = aFonts.concat(aNonMoz)
	aFonts.sort()

	try {
		let el = dom.tzpDiv, data = []
		aFonts.forEach(function(font){
			el.style.font ='' // always clear in case a font is invalid/deprecated
			el.style.font = font
			let family = getComputedStyle(el)['font-family']
			if (!data.includes(family)) {
				data.push(family)
				isSystemFont.push(font)
			}
		})
		if (isGecko) {
		// we use isSystemFont in fntSizes where -moz group doesn't match non -moz even though all of
		// aFonts have the same computedStyes: ensure we have one of each
			if (0 == isSystemFont.filter(x => aMoz.includes(x).length)) {isSystemFont.push(aMoz[0])}
		}
		isSystemFont.sort()
		exit(isSystemFont.join(', '))
	} catch(e) {
		exit(e.name) // log nothing: we run in fonts later
	}
})

function get_isVer(METRIC) {
	if (!isGecko) {return}
	let t0 = nowFn()
	//console.log('isVer start', t0)

	isVer = cascade()
	if (164 == isVer) {isVerExtra = '+'} else if (152 == isVer) {isVerExtra = ' or lower'}
	log_perf(SECTG, METRIC, t0,'', isVer + isVerExtra)
	// gecko block mode
	isBlock = isVer < isBlockMin
	if (isBlock) {run_block('gecko'); return} // sets isStop
	// set smarts / modes
	smartFn('early')
	if (!isSmart && isVer < isSmartMin) {run_basic()}
	return

	function cascade() {
		// JFC: starting FF155, release cadence is now 2 weeks
		let test
		try {
			// old-timey check(s): avoid false postives: must be 140 or higher
			let isCascade	= false
			try {if (HTMLAreaElement.prototype.hasOwnProperty('hreflang')) isCascade = true} catch(e) {} // 2039500 153 or higher
			if (!isCascade) return 152

			// now cascade
			try {
				if (CSSStyleProperties.prototype.hasOwnProperty('-webkit-box-decoration-break')) return 164} catch(e) {} // 1962618
			try {
				let n = 0
				let test = {__proto__: Iterator.prototype,
					next() {let i = ++n; return {done: false, get value() {if (i === 1) throw 'a'}}}
				}
				test.drop(1).next().value; return 163 // 2092545
			} catch (e) {}
			if (is162) return 162 // 2084937: set earlier
			try {if (SVGImageElement.prototype.hasOwnProperty('referrerPolicy')) return 161} catch(e) {} // 2079321
			// 160: 2078698 (requires FF151+)
			try {
				if (SVGAElement.prototype.hasOwnProperty('origin')) { // FF155+
					test = new RegExp('(?:[\\u{1F600}])$','u').exec('abc'+ String.fromCodePoint(0x1F600))
					if (test === null || test.index !== 3 || test[0].length !== 2) throw 'error'
					return 160
				}
			} catch(e) {}
			// 159: fast-path: pref dom.security.sanitizer.enabled (true FF148+)
			try {if (undefined !== Document.parseHTML('<noscript><p>x</noscript>y').body.firstChild.localName) return 159} catch(e) {} // 1960845
			if (is158) return 158 // 2074024: set earlier
			// 158: fast-path: pref dom.security.sanitizer.enabled (true FF148+) controls the API | property is FF158+
			try {if (window.Sanitizer.prototype.hasOwnProperty('setJavascriptURLs')) return 158} catch(e) {} // 2068934
			try {
				test = '<nobr><table><marquee></table><nobr>'
				if (2 == (new DOMParser).parseFromString(test, 'text/html').body.children.length) return 157 // 2049083
			} catch(e) {}
			try {
				test = (new DOMParser).parseFromString('<select><button></button></select>', "text/html")
				if ('button' == test.body.firstChild.firstChild.type) return 156 // 2064013
			} catch(e) {}
			try {if (SVGAElement.prototype.hasOwnProperty('origin')) return 155} catch(e) {} // 2058578
			try {test = new Date('4294967303').toISOString()} catch(e) {if ('RangeError: invalid date' == e+'') {return 154}} // 2027609
			return 153
		} catch(e) {
			console.error(e)
			return 0
		}
	}
}

let is158 = false, is162 = false
function get_isVer_lookups() {
	// early version checks
		// version detection exits on first match, but the following are promises
		// check these early  - see run_immediate()
		// ToDo: not promised here either as ample time but should really promise each one
	// timestamps
		// cold page load: tests at 91 vs isVer at 390
		//   cached files: tests at 30 vs isVer at 78 to 116

	// 162: 2084937 0.15ms
	try {
		let t1 = nowFn()
		const jwk = {kty: 'oct', k: 'AAECAwQFBgcICQoLDA0ODxAREhMUFRYXGBkaGxwdHh8', alg: 'HS256', key_ops: ['sign', 'verify', 'verify']}
		crypto.subtle.importKey('jwk', jwk, {name: 'HMAC', hash:'SHA-256'}, true, ['sign']).then(a => {
		}).catch(function(err){
			is162 = 'DataError: Data provided to an operation does not meet requirements' == err
			//console.log('162', performance.now())
			//log_perf(SECTG, 'is162', t1,'', is162)
		})
	} catch(e) {}
	// 158: 2074024 0.15ms | 158 has a fast-path fallback
	try {
		let t0 = nowFn()
		let alg = {hash: 'SHA-256', length: 4294967424, name: 'HMAC'}
		crypto.subtle.generateKey(alg, false, ['sign']).catch(err => {
			is158 = 'TypeError: The operation could not be performed.' == err
			//console.log('158', performance.now())
			//log_perf(SECTG, 'is158', t0,'', is158)
		})
	} catch(e) {}
}

function get_isVoices() {
	try {
		let t0 = nowFn(), v = []
		speechSynthesis.getVoices().forEach((voice) => {v.push(voice.name)})
		log_perf(SECTG, 'isVoices', t0, '', v.length)
	} catch(e) {}
}

const get_isXML = () => new Promise(resolve => {
	// get once ASAP +clear console: not going to change between tests
		// gecko change app lang and it requires closing and a new tab
		// blink changing app lang also asks for a relaunch
			// note: blink doesn't seem to translate these, or it's not tied to either app or web-content language
		// assume webkit requires an app restart

	let t0 = nowFn(), delimiter = ':'
	const list = {
		n02: 'a', n03: '', n04: '<>', n05: '<', n07: '<x></X>', n08: '<x x:x="" x:x="">',
		n09: '<x></x><x>', n11: '<x>&x;', n14: '<x>&#x0;', n20: '<x><![CDATA[', n27: '<x:x>',
		n28: '<x xmlns:x=""></x>', n30: '<?xml v=""?>'
	}
	try {
		let parser = new DOMParser
		let isMethod = isGecko ? 'gecko' : 'other'
		// determine method for non-gecko engines
		if (!isGecko) {
			// e.g. servo|ladybird fail in both
			let testother, testgecko
			let testdoc = parser.parseFromString('a', 'application/xml')
			let testtarget = testdoc.getElementsByTagName('parsererror')[0]
			try {testother = typeFn(testtarget.innerText)} catch(e) {testother = zErr}
			try {
				testgecko = typeFn(testtarget.firstChild)
				if ('empty object' == testgecko) {
					testgecko = typeFn(testtarget.firstChild.textContent)
					if ('string' == testgecko && 'string' !== testother) {isMethod = 'gecko'}
				}
			} catch(e) {
				testgecko = zErr
			}
			// we start as other and only set method to gecko if it should work
				// therefore it it stays on other but isn't a string then nothing will work
			let isContinue = false
			if ('other' == isMethod && 'string' == testother) {isContinue = true}
			if (!isContinue) {
				// no need to record specific not supported | we already know the engine, just return n/a
				// servo = two identical errors | ladybird = undefined | null
				//isXML = testother +' | '+ testgecko
				isXML = zNA
				return resolve()
			}
		}

		for (const k of Object.keys(list)) {
			let doc = parser.parseFromString(list[k], 'application/xml')
			let target = doc.getElementsByTagName('parsererror')[0]
			//if ('n02' == k && !isGecko) {console.log(doc.getElementsByTagName('parsererror')[0])} //debug

			let str, value, parts, typeCheck
			if ('gecko' == isMethod) {str = target.firstChild.textContent} else {str = target.innerText}
			if (runST) {str =''}
			typeCheck = typeFn(str)
			if ('string' !== typeCheck) {throw zErrType + typeCheck}

			if ('gecko' == isMethod) {
				// gecko
				//split into parts: works back to FF52 and works with LTR
				parts = str.split('\n')
				if ('n02' == k) {
					// ensure 3 parts: e.g. hebrew only has 2 lines
					let tmpStr = parts[1]
					let loc = window.location+'', locLen = loc.length, locStart = tmpStr.indexOf(loc)
					if (undefined == parts[2]) {
						let position = locLen+ locStart
						parts[1] = (tmpStr.slice(0, position)).trim()
						parts.push((tmpStr.slice(-(tmpStr.length - position))).trim())
					}
					// set delimiter: should aways be the last item in parts[1] after we strip location
						// usually = ":" (charCode 58) but zh-Hans-CN = "：" (charCode 65306) and my = " -"
					let strLoc = (parts[1].slice(0, locStart)).trim() // trim
					delimiter = strLoc.slice(-1) // last char
					// concat some bits
						// don't trim strName prior to +delimiter (which is length 1)
						// e.g. 'fr','my' have a preceeding space, so capture that
					let strName = parts[0].split(delimiter)[0] + delimiter
					// use an object as joining for a string can get weird with RTL
					let oData = {
						'delimiter': delimiter +' (' + delimiter.charCodeAt(0) +')', // redundant but record it for debugging
						'error': strName,
						'line': parts[2].trim(),
						'location': strLoc,
					}
					isXML['n00'] = oData
				}
				// parts[0] is always the error message
				value = parts[0]
				let trimLen = parts[0].split(delimiter)[0].length + 1
				value = value.slice(trimLen).trim()
			} else {
				// blink + webkit
				let newtarget = target.children
				// [0] "This page contains the following errors:"
				// [1] "error on line X at column Y: " + actual error
				// [2] "Below is a rendering of the page up to the first error."
				str = newtarget[1].textContent
				// cleanup english XML messages: I don't think blink or webkit translate these
				let isErrorStr = '', isError = 'error on line' == str.slice(0,13)
				if (isError) {
					let position = str.indexOf(": ")
					if (position > 0) {
						isErrorStr = str.slice(0,28)
						str = str.slice(position + 2)
					}
				}
				value = str.replace(/\n/g,'')
				if ('n02' == k) {
					if (isError) {
						isXML['n00'] = {0: newtarget[0].textContent, 1: isErrorStr, 2: newtarget[2].textContent}
					} else {
						isXML['n00'] = {0: newtarget[0].textContent, 2: newtarget[2].textContent}
					}
				}
				//if ('n02' == k) {console.log(str, '\n', newtarget)} //debug
			}
			isXML[k] = value
		}
	} catch(e) {
		isXML = e+''
	}
	if (isGecko && gClear) {console.clear()}
	log_perf(SECTG, 'isXML', t0,'', ('string' == typeof isXML ? zErr : ''))
	return resolve()
})

function get_isXSLT() {
	// FF151: dom.xslt.enabled
		// no need to record the error, returning n/a catches the entropy/change
		// the boolean can be used to determine health

	// note: this does not reflect the preference on reruns but rather the error
		// e.g. once enabled, the error is not thrown even if the pref is flipped to false
	isXSLT = isGecko ? true : false
	if (isGecko) {
		try {
			let x = new XSLTProcessor()
		} catch(e) {
			if ('ReferenceError: XSLTProcessor is not defined' == e+'') {isXSLT = false}
		}
	}
	return
}

/*** PREREQ ***/

const get_isAudioNoise = (id) => new Promise(resolve => {
	// no need to do anything if not running the audio section
	if ('all' !== id && 11 !== id || undefined == window.OfflineAudioContext) {return resolve()}
	isAudioNoise = false
	isAudioString = ''

	// create a known array of one value and diff
	// offset at 0.5 (1/2), 0.25 (1/4), 0.125 (1/8), 0.0625, 0.015625, 0.0078125, 0.00390625 etc
		// all work: i.e no noise if there is no noise (gecko/blink)
		// some extensions require smaller sizes to trigger noise e.g. chameleon requires 0.0078125 or lower
	/* results | at 0.0078125, 1000, no bucketing
	100% noise |   0% variation      = chameleon
	 10% noise |  95% variation | ±  = canvas blocker
	  1% noise |   0% variation      = fingerprint spoofing (it's an extension)
	100% noise | 100% variation | ±  = JShelter little
	100% noise | 100% variation | -  = JShelter strict
	 25% noise | 100% variation | ±  = Privacy Thing
	100% noise |   0% variation      = brave
	100% noise |  67% variation | ±  = helium
	*/

	function exit(string, noise) {
		// string zErr, zErrTime, none .. or a noise FP
		isDone = true
		//console.log(performance.now() - t0, noise)
		log_perf(SECTP, 'isAudioNoise', t0,'', string)
		// if zErr or timed out we should add an alert
		if (zErr == string || zErrTime == string) {
			log_alert(11, 'isAudioNoise', string, isScope, false) // don't persist since it's a prereq
		}
		isAudioNoise = noise
		if (isAudioNoise) {isAudioString = string}
		return resolve()
	}
	setTimeout(function() {if (!isDone) {exit(zErrTime, false)}}, 300)

	async function get_noise(offset = 0.0078125, len = 500) {
		try {
			if (!runTE) {
				if (runSE) {foo++}
				const OfflineContext = window.OfflineAudioContext
				const context = new OfflineContext(1, len, 44100);
				const source = context.createConstantSource();
				source.offset.value = offset;
				source.connect(context.destination);
				source.start(0);
				const samples = (await context.startRendering()).getChannelData(0);

				let countUp = 0, countDown = 0, sNoise = new Set()
				for (let i=0; i < samples.length; i++) {
					let value = samples[i]
					if (value !== offset) {
						sNoise.add(offset - value)
						if (value < offset) {countDown++} else if (value > offset) {countUp++}
					}
				}
				let count = countUp + countDown, aFP = []
				if (count > 0) {
					// we can bucketize these later
					let percentage = Math.round((count/len) * 100)
					aFP.push(percentage +'% noise')
					// variations
					let isStable = 1 == sNoise.size
					if (isStable) {
						// if all noise is the same no need to measure + or - as it could be random
						aFP.push('0% variation')
					} else {
						percentage = Math.round((sNoise.size/count) * 100)
						aFP.push(percentage +'% variation')
						// movement direction
						if (countUp > 0 && countDown > 0) {aFP.push('±')
						} else if (countUp > 0) {aFP.push('+')} else {aFP.push('-')}
					}
				}
				if (!isDone) {
					let str = aFP.length ? aFP.join(' | ') : 'none'
					exit(str, 'none' !== str)
				}
			}
		} catch (e) {
			exit(zErr, false)
		}
	}

	let t0 = nowFn(), isDone = false
	get_noise()
})

function get_isDomRect() {
	// like canvas: this is only testing for protection, so always run in gecko including basic mode
	// determine valid domrect methods + grab data for analysis

	// run for all engines, but only use rsults in gecko
	// reset
	oDomRect = {}
	if (isGecko) {
		// assume lies
		isDomRect = -1
		aDomRect = [false, false, false, false]		
	}

	let t0 = nowFn()
	const names = ['element_getbounding', 'element_getclient','range_getbounding','range_getclient']
	const props = ['bottom','height','left','right','top','width','x','y']
	let el = dom.tzpRect
	for (let i=0; i < 4; i++) {
		let METRIC = names[i]
		let tmpobj = {}, hash
		try {
			let obj
			if (0 == i) {
				obj = el.getBoundingClientRect()
			} else if (1 == i) {
				obj = el.getClientRects()[0]
			} else {
				let range = document.createRange()
				range.selectNode(el)
				obj = (2 == i ? range.getBoundingClientRect() : range.getClientRects()[0] )
			}
			props.forEach(function(prop){
				let value = obj[prop]
				if (runST && i == 0) {value = 's'}
				let typeCheck = typeFn(value)
				if ('number' !== typeCheck) {throw zErrType + typeCheck}
				if (runSL) {value += 0.1}
				tmpobj[prop] = value
			})
			hash = mini(tmpobj)
			aDomRect[i] = ('642e7ef0' == hash)
		} catch(e) {
			log_error(15, 'domrect_'+ METRIC, e)
			aDomRect[i] = zErr
			tmpobj = zErr
			hash = zErr
		}
		if (undefined == oDomRect[hash]) {
			oDomRect[hash] = {'data': tmpobj, 'methods': [METRIC]}
		} else {
			oDomRect[hash]['methods'].push(METRIC)
		}
	}

	if (!isGecko) {
		// set true on non-gecko
		// notes
			// servo seems stable (different results to gecko), but not all four methods match
			// blink is unstable, changes with zoom
			// ladybird: seems stable (different results to gecko)
		aDomRect = [true, true, true, true]
	}

	//aDomRect = [false, false, false, false] // -1
	//aDomRect = [true, false, false, false] // 0
	//aDomRect = [false, true, false, false] // 1
	//aDomRect = [false, false, true, false] // 2
	//aDomRect = [false, false, false, true] // 3
	isDomRect = aDomRect.indexOf(true)
	//console.log(isDomRect, aDomRect)

	if (isGecko) {log_perf(SECTP, 'isDomRect', t0,'', aDomRect.join(', '))}
	return
}

function get_isPerf() {
	isPerf = false
	for (let i=1; i < 50 ; i++) {
		try {
			let value = Math.trunc(performance.now() - performance.now())
			if (0 !== value && -1 !== value) {return}
		} catch(e) {return}
	}
	isPerf = true
}

const get_isDataURI = () => new Promise(resolve => {
	/* notes
		blink: deviceMemory is undefined
		gecko: devicePixelRatio (at least) requires the iframe to be not hidden otherwise it always
			returns `1` at any DPR + zoom. Instead the iframe can be offscreen and/or 0 size
	*/
	// ToDo: the dataURI collection needs error handling/type checking per metric
	let t0 = nowFn()
	isDataURI = false // reset
	if ('' == isDataURIKeys) {
		isDataURIKeys = 'devicePixelRatio: window.devicePixelRatio, '
			+'device_mozOrientation: screen.mozOrientation, '
			+'device_orientation_angle: screen.orientation.angle, '
			+'device_orientation_type: screen.orientation.type, '
			+'hardwareConcurrency: navigator.hardwareConcurrency, '
			+'languages: navigator.languages, '
			+'screen_availHeight: screen.availHeight, '
			+'screen_availLeft: screen.availLeft, '
			+'screen_availTop: screen.availTop, '
			+'screen_availWidth: screen.availWidth, '
			+'screen_left: screen.left, '
			+'screen_height: screen.height, '
			+'screen_top: screen.top, '
			+'screen_width: screen.width, '
			+'timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone, '
			+'window_mozInnerScreenX: window.mozInnerScreenX, '
			+'window_mozInnerScreenY: window.mozInnerScreenY, '
			+'window_outerHeight: window.outerHeight, '
			+'window_outerWidth: window.outerWidth, '
			+'window_screenX: window.screenX, '
			+'window_screenY: window.screenY, '
	}
	const innerDoc = `<!DOCTYPE html><html><body><script>
		parent.postMessage({type: 'dataURI', data: {`+ isDataURIKeys +`}}, '*');
		<\/script></body></html>`
	const dataUri = 'data:text/html,' + encodeURIComponent(innerDoc)
	try {dom.tzpDataURI.setAttribute('src', 'javascript:false')} catch(e) {} // block content scripts
	dom.tzpDataURI.src = dataUri

	// check
	function check() {
		let timetaken = Math.floor(nowFn() - t0)
		let isSuccess = false !== isDataURI
		if (isSuccess || timetaken > 100) {
			clearInterval(timer)
			//log_debug(1, 'isDataURI', isDataURI)
			log_perf(SECTP, 'isDataURI', t0,'', isSuccess)
			return resolve()
		}
	}
	let timer = setInterval(check, 5)
})

/** CLICKING **/

function copyclip(element) {
	if ('clipboard' in navigator) {
		try {
			let content = dom[element].innerHTML
			if ('metricsDisplay' == element) {
				content = dom['metricsTitle'].innerHTML +'\n\n'+ content
			}
			// remove spans, change linebreaks
			let regex = /<br\s*[\/]?>/gi
			content = content.replace(regex, '\r\n')
			content = content.replace(/<\/?span[^>]*>/g,'')
			// get it
			navigator.clipboard.writeText(content).then(function() {
				// indicate it
				try {
					let target = dom.metricsBtnCopy
					target.classList.add('indicate')
					target.classList.remove('btn0')
					setTimeout(function() {
						target.classList.add('btn0')
						target.classList.remove('indicate')
					}, 500)	
				} catch(e) {}
			}, function() {
				// clipboard write failed
			})
		} catch(e) {}
	}
}

function showhide(id, style) {
	let items = document.getElementsByClassName('tog'+ id)
	for (let i=0; i < items.length; i++) {items[i].style.display = style}
}

function togglerows(id, word) {
	let items = document.getElementsByClassName('tog'+ id)
	let	style = items[0].style.display == 'table-row' ? 'none' : 'table-row'
	for (let i=0; i < items.length; i++) {items[i].style.display = style}
	if ('btn' == word) {
		word = '['+ ('none' == style ? '+' : '-') +']'
	} else {
		word = ('none' == style ? '&#9660; show ' : '&#9650; hide ') + ('' == word || word === undefined ? 'details' : word)
	}
	try {dom['label'+ id].innerHTML = word} catch(e) {}
}

/*** METRICS DISPLAY ***/

function json_highlight(json, clrValues = false, target = '') {
	let clrSymbols = false
	let clrBoolean = ('pixels_match' == target || 'screen_dataURIs_match' == target)
	if ('health' == overlayName) {
		clrValues = false
		if ('_summary' == overlayHealth) {clrSymbols = true}
	}
	if ('string' !== typeof json) {
		// get the overlay width and use that to calculate a json maxlength
			// old hardcoded code: linux 88, android 68, windows/mac incl. BB = 95
		let minLen = 50, len = isDesktop ? 95 : minLen
		overlayInfo = ''
		try {
			// we use the table width because it is visible
				// overlaycontent available width is 100px less
			let contentWidth = dom.tbfp.clientWidth - (100 + isScrollbar) 
			len = (contentWidth/overlayCharLen) - 2 // give us some wiggle room
			if (len < minLen) {len = minLen} else {len = Math.floor(len)}
			overlayInfo = contentWidth +' | '+ overlayCharLen +' | '+ len
			let strLast = '1234567890', strSpacer = (' ').repeat(len -(overlayInfo.length + strLast.length))
			overlayInfo += strSpacer + strLast
		} catch(e) {}
		json = json_stringify(json, len);
	}
	json = json.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
	return json.replace(/("(\\u[a-zA-Z0-9]{4}|\\[^u]|[^\\"])*"(\s*:)?|\b(true|false|null)\b|-?\d+(?:\.\d*)?(?:[eE][+\-]?\d+)?)/g, function (match) {
		var cls = 'number';
		if (/^"/.test(match)) {
			if (/:$/.test(match)) {
				cls = 'key';
			} else {
				if (clrValues) {
					cls = 'string';
				} else if (clrSymbols) {
					cls =''
					match = match.replace(tick0, green_tick0)
					match = match.replace(cross0, red_cross0)
				} else {
					return match
				}
			}
		} else if (/true|false/.test(match)) {
			if (clrBoolean) {
				cls = (/true/.test(match)) ? 'boolean' : 'red'
			} else {
				cls = 'boolean';
			}
		} else if (/null/.test(match)) {
			cls = 'null';
		}
		return '<span class="'+ cls +'">'+ match +'</span>'
	})
}

function json_stringify(passedObj, overlayMaxLength = 95, options = {}) {
	/* https://github.com/lydell/json-stringify-pretty-compact */
	const stringOrChar = /("(?:[^\\"]|\\.)*")|[:,]/g;
	const indent = JSON.stringify(
		[1],
		undefined,
		options.indent === undefined ? 2 : options.indent
	).slice(2, -3);
	const maxLength =
		indent === ''
			? Infinity
			: options.maxLength === undefined
			? overlayMaxLength
			: options.maxLength;
	let { replacer } = options;

	return (function _stringify(obj, currentIndent, reserved) {
		if (obj && 'function' === typeof obj.toJSON) {
			obj = obj.toJSON()
		}
		const string = JSON.stringify(obj, replacer);
		if (string === undefined) {
			return string
		}
		const length = maxLength - currentIndent.length - reserved;
		if (string.length <= length) {
			const prettified = string.replace(
				stringOrChar,
				(match, stringLiteral) => {
					return stringLiteral || `${match} `;
				}
			);
			if (prettified.length <= length) {
				return prettified;
			}
		}
		if (replacer != null) {
			obj = JSON.parse(string);
			replacer = undefined;
		}
		if ('object' == typeof obj && obj !== null) {
			const nextIndent = currentIndent + indent;
			const items = [];
			let index = 0;
			let start;
			let end;
			if (Array.isArray(obj)) {
				start = '[';
				end = ']';
				const { length } = obj;
				for (; index < length; index++) {
					items.push(
						_stringify(obj[index], nextIndent, index === length - 1 ? 0 : 1) ||
						'null'
					);
				}
			} else {
				start = '{';
				end = '}';
				const keys = Object.keys(obj);
				const { length } = keys;
				for (; index < length; index++) {
					const key = keys[index];
					const keyPart = `${JSON.stringify(key)}: `;
					const value = _stringify(
						obj[key],
						nextIndent,
						keyPart.length + (index === length - 1 ? 0 : 1)
					);
					if (value !== undefined) {
						items.push(keyPart + value);
					}
				}
			}
			if (items.length > 0) {
				return [start, indent + items.join(`,\n${nextIndent}`), end].join(
				`\n${currentIndent}`
				);
			}
		}
	return string;
	})(passedObj, '', 0);
}

function metricsAction(type) {
	if ('close' == type) {
		dom.modaloverlay.style.display = 'none'
		dom.overlay.style.display = 'none'
		dom.metricsDisplay.innerHTML = '' // clear so we always start at the top
		dom.overlayInfo.innerHTML = ''
	} else if ('console' == type) {
		if (metricsData !== undefined) {console.log(metricsTitle, metricsData)}
	} else if ('download' == type) {
		if (metricsData == undefined) {return}
		try {
			let name = metricsPrefix + (metricsTitle.replace(/: /g, '_')).toLowerCase()
			var file = new Blob([JSON.stringify(metricsData, null, 2)], {type: 'application/json'})
			var a = document.createElement('a')
			a.href = URL.createObjectURL(file)
			a.download = name
			a.click()
		} catch(e) {
			console.error(e)
		}
	} else {
		// user changed settings
		dom.metricsDisplay.innerHTML = ''
		// force delay so reflow = always start at the top
		setTimeout(function() {
			metricsShow(overlayName, overlayScope)
		}, 0)
	}
}

function metricsEvent(evt) {
	if ('block' !== dom.modaloverlay.style.display) {return}
	evt = evt || window.event
	var isEscape = false
	if ('key' in evt) {
		isEscape = ('Escape' == evt.key || 'Esc' == evt.key)
	} else {
		isEscape = (27 == evt.keyCode)
	}
	if (isEscape) {metricsAction('close')}
	/* don't control ctrl-c as it prevents copying selected text
	if ((evt.ctrlKey || evt.metaKey) && 67 == evt.keyCode) {
		copyclip('metricsDisplay') // ctrl+c: disable
	}
	*/
}

function metricsShow(name, scope) {
	overlayName = name

	let isKit = false, isComment = ''
	if (isGecko & isSmart) {
		// atm this is pretty much limited to:
			// health, health_slider, pixels_match, timezone_offsets_data, fonts_detected
			// timing_precision_data, canvas_consistency*
		try {
			let btn = dom[scope+name]
			if (undefined == btn) {btn = dom[name]}
			isKit = 'btngood' == btn.children[0].classList[0]
		} catch(e) {}
	}
	if (isKit) {dom.overlaykit.classList.remove('hidden')} else {dom.overlaykit.classList.add('hidden')}

	let isVisible = dom.modaloverlay.style.display == 'block'
	let aShowFormat = ['fingerprint','health'] // lies need to be made into an object with metrics as key
	let isSection = sectionNames.includes(name)
	let isShowFormat = aShowFormat.includes(name) || isSection
	let isHealth = name == 'health'

	let target = name, overlayScope = scope
	if (isShowFormat) {target = metricsUI(target, isVisible, isSection, isHealth)}
	let data, color = 99, filter = ''
	if (name == SECT97 || name == SECT98 || name == SECT99) {
		// prototype/proxy
		data = gData[name]
	} else if (scope+'_health_metrics' == name) {
		data = gData.health[scope+'_metrics']
		target = 'health_metrics'
	} else if ('health_slider' == name) {
		data = gData.health[scope+'_slider']
		target = 'health_slider'
		if ('android' !== isOS) {
			isComment = 'note: <code>ion_and/or_jit</code> only indicates that at least one of '
				+'<code>ion</code> or <code>baselinejit</code> is as such'
		}
	} else if (zFP+'_metrics' == name) {
		data = gData[zFP][scope+'_metrics']
	} else if (aShowFormat.includes(name)) {
		// FP/health
		if (isHealth) {
			if (!dom.healthAll.checked) {filter = dom.healthPass.checked ? '_pass' : '_fail'}
			if (overlayHealth == '_detail') {overlayHealth = ''; target = name}
		} else {
			if (overlayFP == '_detail') {overlayFP = ''; target = name}
		}
		data = gData[name][scope + (isHealth ? overlayHealth + filter : overlayFP)]
	} else if (name == 'alerts' || name == 'debug' || name == 'errors' || name == 'lies') {
		// global alerts/debug/errors/lies
		data = gData[name][scope]
	} else if (isSection) {
		// section
		if (overlaySection == '_detail') {overlaySection = ''; target = name}
		data = sData[zFP][scope + overlaySection][name]
	} else {
		// section alerts/debug/errors/lies
		let nameslice = name.slice(0,4)
		if (nameslice == 'erro' || nameslice == 'aler' || nameslice == 'lies' || nameslice == 'debu') {
			let slicelen = nameslice == 'lies' ? 4 : 6
			if (nameslice == 'debu') {slicelen = 5}
			target = name.slice(0, slicelen)
			name = name.slice(slicelen)
			data = sData[target][scope][name]
			target = target.toUpperCase() +': '+ name
		} else {
			// detail data
			data = sDetail[scope][name]
		}
	}
	metricsData = data
	let aCached = ['fingerprint','fingerprint_flat']
	let aSectionCached = ['misc','elements']
	let isCache = aCached.includes(target) || aSectionCached.includes(target)
	let cTarget = scope + (aSectionCached.includes(target) ? '_'+ target : overlayFP)

	let aNoColor = ['element_keys','window_functions']
	let isColor = !aNoColor.includes(target)
	let	display = data !== undefined ? (isCache ? sDataTemp['cache'][cTarget] : json_highlight(data, isColor, target)): ''
	if ('' !== isComment) {display += '<br><br>'+ s99 + isComment + sc}
	// dev: no need to display overlayInfo everywhere, limit
	if ('feature' == name) {dom.overlayInfo.innerHTML = overlayInfo}

	//add btn, show/hide options, display
	let hash = mini(data)
	metricsTitle = (scope == undefined ? '' : scope.toUpperCase() +': ') + target + filter +': '+ hash
	dom.metricsTitle.innerHTML = metricsTitle
	if (isVisible) {
		// avoid reflow
		dom.metricsDisplay.innerHTML = display
	} else {
		//dom.metricDownload.style.display = isShowFormat ? 'inline' : 'none'
		//^allow download everwhere

		dom.metricOptions.style.display = isShowFormat ? 'block' : 'none'
		dom.modaloverlay.style.display = 'block'
		dom.overlay.style.display = 'block'
		// delay so overlay is painted
		setTimeout(function() {dom.metricsDisplay.innerHTML = display}, 0)
	}
}

function metricsUI(target, isVisible, isSection, isHealth) {
	if (!isVisible) {
		// tidy up options
		dom.optFlat.style.display = target == 'fingerprint' ? 'block': 'none'
		dom.optList.style.display = target == 'fingerprint' ? 'block': 'none'
		dom.groupHealth.style.display = isHealth ? 'block' : 'none'

		// ensure suitable options
		let selected = ''
		if (isSection) {
			overlaySection = ('' == overlaySection ? '_detail' : '_summary')
			selected = overlaySection
		} else if (isHealth) {
			overlayHealth = ('' == overlayHealth ? '_detail' : '_summary')
			selected = overlayHealth
		} else {
			if (overlayFP == '') {overlayFP = '_detail'}
			selected = overlayFP
		}
		dom['optFormat'+ selected].checked = true
	}

	// update final target to match checked item
	let items = document.getElementsByName('optOverlay')
	for (let i=0; i < items.length; i++) {
		if (items[i].checked) {
			target += items[i].value
			let check = items[i].value
			if (isSection) {overlaySection = check} else if (isHealth) {overlayHealth = check} else {overlayFP = check}
		}
	}
	// return final target
	return target
}

/*** OUTGOING ***/

function lookup_health(sect, metric, scope, isPass) {
	// return summary 'error/untrustworthy/str/hash' + detail (underlying data)
	if ('window.caches' == metric) {metric = 'caches'}
	let data ='', hash =''
	// error?
	try {data = gData['errors'][scope][sect][metric]; if (undefined !== data) {return([zErr, data])}} catch(e) {}

	if ('pixels_match' == metric || 'screen_dataURIs_match' == metric) {
		data = sDetail[scope][metric]
		if ('string' == typeof data) {return([zErr, data])}
	}
	// lies
	try {data = gData['lies'][scope][sect][metric]; if (undefined !== data) {return([zLIE, data])}} catch(e) {}

	// nested, lookups, FP|detail data
	try {
		// nested
		let nested ='', tmpdata, sDetailTemp
		if ('pixels_match' !== metric && 'pixels_' == metric.slice(0,7)) {nested = 'pixels'; metric = metric.replace('pixels_','')
		} else if ('useragent_' == metric.slice(0,10)) {nested = 'useragent'; metric = metric.replace('useragent_','')
		} else if ('media_' == metric.slice(0,6)) {nested = 'media'; metric = metric.replace('media_','')
		} else if ('font_support_graphite_test' == metric) {nested = 'font_support'; metric = metric.replace('font_support_','')
		}

		// detail lookup
		let datalookup
		if (sDetail[scope].lookup[metric] !== undefined) {datalookup = sDetail[scope].lookup[metric]}
		// data
		if (undefined !== datalookup) {
			data = datalookup
		} else if ('' !== nested) {
			data = gData[zFP][scope][sect]['metrics'][nested]['metrics'][metric]
		} else if ('font_names' == metric || 'pixels_match' == metric || 'screen_dataURIs_match' == metric) {
			// special case font names: not in FP / hash = full enumeration
			data = sDetail[scope][metric]
			hash = mini(data)
		} else {
			data = gData[zFP][scope][sect]['metrics'][metric]
		}

		if (undefined !== data) {
			let typeCheck = typeFn(data, true)
			hash = '' == hash ? data : hash
			// handle sDetailTemp: copy per run so it doesn't change in gData
			if (undefined !== sDetail[scope][metric +'_rawdetail']) {
				sDetailTemp = sDetail[scope][metric +'_rawdetail']
			} else if (undefined !== sDetail[scope][metric]) {
				sDetailTemp = sDetail[scope][metric]
			}
			if (undefined !== sDetailTemp) {
				if (!isPass) {
					// special case font names/faces: detail should reflect isPass: can't just check for !== undefined
					// e.g. windows FPP will still have unexpected data (for RFP)
					if ('font_faces' == metric || 'font_names' == metric || 'font_offscreen' == metric) {
						sDetailTemp = sDetail[scope][metric +'_health']
					}
				}
				let tmpCheck = typeFn(sDetailTemp)
				if ('object' == tmpCheck) {
					data = {}
					for (const k of Object.keys(sDetailTemp)) {data[k] = sDetailTemp[k]}
				} else if ('array' == tmpCheck) {
					data = []
					sDetailTemp.forEach(function(item){data.push(item)})
				}
			}
			if ('object' === typeCheck) {
				try {hash = gData[zFP][scope][sect]['metrics'][metric].hash} catch(e) {}
			}
			return([hash, data])
		}
	} catch(e) {
		console.log(metric,e)
	}
	return(['',''])
}

function output_health(scope) {
	// done after populating global FP, errors, lies
	if (!isSmart) {return}
	let h = "health", countPass = 0, countTotal = Object.keys(gData.health[scope +'_collect']).length
	gData[h][scope] = {}
	gData[h][scope +'_metrics'] = []
	gData[h][scope +'_fail'] = {}
	gData[h][scope +'_pass'] = {}
	gData[h][scope +'_summary'] = {}
	gData[h][scope +'_summary_fail'] = {}
	gData[h][scope +'_summary_pass'] = {}

	// slider
	let target = gData.health[scope +'_collect_slider']
	if (isBB) {
		try {
			let tmpobj = {}
			for (const k of Object.keys(target).sort()) {
				let level = target[k][0], detail = target[k][1]
				// except math these are all binary: enabled/disabled | true/false
					// math is a hash, but standard/safer is always set based on zE/zD so just reverse it
				if (k.includes('math')) {
					if ('standard' == level) {detail = zE} else if ('safer' == level) {detail = zD}
				}
				if (undefined == tmpobj[level]) {tmpobj[level] = {}}
				tmpobj[level][k] = detail
			}
			// sort by level
			let key = scope +'_slider' 
			gData[h][key] = {}
			for (const k of Object.keys(tmpobj).sort()) {gData[h][key][k] = tmpobj[k]}
			// any failures or more than one level, then red
			let color = (undefined !== tmpobj['fail'] || 1 !== Object.keys(tmpobj).length) ? 'bad' : 'good'
			dom[scope + h +'_slider'].innerHTML = addButton(color, 'health_slider', 'slider')
		} catch(e) {
			console.log(e)
		}
	}

	target = gData.health[scope +'_collect']
	try {
		for (const metric of Object.keys(target).sort()) {
			try {
				let sect = target[metric][0]
				let isPass = target[metric][1]
				if (isPass) {countPass++}
				let symbol = isPass ? tick0 : cross0 // use original for hash persistence
				let sub = isPass ? '_pass' : '_fail'
				// lookup
				let data = lookup_health(sect, metric, scope, isPass)
				let summary = data[0], detail = data[1]
				if ('' !== summary) {summary = ' '+ summary}

				// populate detail | note: '' == false (true) | 0 == false (true)
				if ('' == detail && 'string' == typeof detail) {detail = symbol}
				gData[h][scope][metric] = detail
				gData[h][scope + sub][metric] = detail
				// populate summary + metriclist
				gData[h][scope +'_metrics'].push(metric)
				gData[h][scope +'_summary'][metric] = symbol + summary
				gData[h][scope +'_summary'+ sub][metric] = symbol + summary
			} catch(e) {
				console.log(metric, e)
			}
		}
		if (countTotal > 0) {
			let isAll = countPass == countTotal
			let overlayHealthCount = countPass +'/'+ countTotal
			let btnPart1 = addButton((isAll ? 'good' : 'bad'), h, countPass)
			btnPart1 = btnPart1.replace(']','') +'<span style="letter-spacing: -0.2em"> | </span>'
			dom[scope + h].innerHTML = btnPart1
				+ addButton(0,'document_health_metrics', countTotal).replace('[','')
			if (isAll) {dom.healthAll.checked = true} else {dom.healthFail.checked = true}
		}
	} catch(e) {
		console.log(e)
	}

	delete gData.health[scope +'_collect_slider']
	delete gData[h][scope +'_collect']
}

function output_perf(id, click = false) {
	if (!isPerf) {return}

	let array = 'all' == id ? gData.perf : sDataTemp.perf
	let target = 'all' == id ? 'tzpPerfG' : 'tzpPerfS'
	let btn = dom[target +'Btn']

	// toggle perf depth
	let isMore = btn.innerHTML === 'less'
	if (click) {
		isMore = !isMore // user toggled it
		btn.innerHTML = isMore ? 'less' : 'more'
	}

	let aPretty = [],
		color1 = " <span class='s14'>",
		color2 = " <span class='s7'>",
		color3 = " <span class='s12'>",
		s98 = "<span class='s99'>", // trimmed
		pageLoad = false,
		isStart = false,
		nFix = isDecimal ? 2 : 0,
		pad = isDecimal ? 18 : 15,
		padFix = isDecimal ? 3 : 0
	if (isMore) {pad = 32}

	try {
		array.forEach(function(array) {
			let type = array[0],
				name = array[1],
				time1 = array[2],
				time2 = array[3],
				extra = array[4]
			if ('string' == typeof extra) {extra = extra.trim()}
			extra = undefined == extra  ? '' : extra !== '' ? ' | '+ extra : ''

			// header
			if (isMore && 1 === type) {
				if ("IMMEDIATE" == name) {pageLoad = true}
				if ("DOCUMENT START" == name) {isStart = true}
				time1 = pageLoad ? " "+ time1 : ""
				aPretty.push(color1 + name +":"+ time1 + sc)
			}
			// section/detail
			if (type > 1) {
				if (id == 'all') {
					time1 = time2 - time1
					time2 = time2 - gt1 // use gt1: only reset on global runs
				}
				time1 = Number(time1).toFixed(nFix)
				time2 = Number(time2).toFixed(nFix)
			}
			// section
			if (2 === type) {
				time2 = id == "all" ? " |"+ color3 + time2.padStart(4 + padFix) +" ms</span>" : ""
				let pretty = name.padStart(pad) +":"+ color2 + time1.padStart(4 + padFix) +"</span> ms"
					+ time2 + extra
				aPretty.push(pretty)
				if (sectionNames.includes(name)) {
					try {
						dom["perf"+ name] = " "+ time1 +" ms"
					} catch(e) {
						console.error('perf'+ name +' element is missing')
					}
				}
			}
			// detail
			if (isMore && 3 === type) {
				name = name.replace(": "+ SECTNF,"")
				if (name.length > pad) {
					let parts = name.split(":")
					let newlen = pad - (parts[1].length + 1)
					name = name.slice(0, newlen) +":"+ parts[1]
				}
				if (id !== "all") {isStart = true}
				time2 = isStart ? " |"+ s98 + time2.padStart(5 + padFix) +" ms</span>" : ''
				let pretty = s98 + name.padStart(pad) + sc +":" + s98 + time1.padStart(5 + padFix) +" ms</span>"
					+ time2 + extra
				aPretty.push(pretty)
			}
		})
		dom[target].innerHTML = aPretty.join("<br>")
	} catch(e) {
		console.error(e)
	}
}

function output_section(section, scope) {
	// ToDo: SANITY CHECKS
	let aSection = section == "all" ? sectionOrder : [section]

	// propagate onces to sDataTemp
		// don't worry about all vs section: sDataTemp is temp
	try {
		btnList.forEach(function(item) {
			let once = item+"once"
			if (gData[once] !== undefined && gData[once][scope] !== undefined) {
				for (const s of Object.keys(gData[once][scope])) {
					if (!sectionNames.includes(s)) {
						// non-section: straight to sData: sorted
						if (sData[item][scope] == undefined) {sData[item][scope] = {}}
						if (sData[item][scope][s] == undefined) {sData[item][scope][s] = {}}
						for (const m of Object.keys(gData[once][scope][s]).sort()) {
							sData[item][scope][s][m] = gData[once][scope][s][m]
						}
					} else {
						// section: to sDataTemp: no sort
							// this is just section onces: _all_ sections to sData etc are looped below
						if (sDataTemp[item][scope] == undefined) {sDataTemp[item][scope] = {}}
						if (sDataTemp[item][scope][s] == undefined) {sDataTemp[item][scope][s] = {}}
						for (const m of Object.keys(gData[once][scope][s])) {
							sDataTemp[item][scope][s][m] = gData[once][scope][s][m]
						}
					}
				}
			}
		})
	} catch(e) {
		console.error(e)
	}

	// propagate data
	let gList = {}, gFlat = {}
	let summary = scope+'_summary', metriclist = scope+'_metrics'
	if (gRun) {
		gData[zFP][summary] = {}
		sData[zFP][summary] = {}
		gData[zFP][metriclist] = []
	}

	aSection.forEach(function(number) {
		let data = {}, datasummary = {}, hash, count, hashsummary
		let name = sectionMap[number]
		sData[zFP][summary][name] = {}
		// section
		try {
			data = {}, datasummary = {}
			let obj = sDataTemp[zFP][scope][number]
			for (const k of Object.keys(obj).sort()) {
				data[k] = obj[k]
				let value = ("object" == typeof data[k] && data[k] !== null ? data[k]["hash"] : data[k])
				datasummary[k] = value
				if (gRun) {
					gFlat[k] = obj[k]
					gList[k] = datasummary[k]
				}
			}
			sData[zFP][scope][name] = data
			hash = mini(data)
			count = Object.keys(data).length

			sData[zFP][summary][name] = datasummary
			hashsummary = mini(datasummary)
			// global
			if (gRun) {
				// FP
				gData[zFP][scope][name] = {}
				gData[zFP][scope][name]["hash"] = hash
				gData[zFP][scope][name]["metrics"] = data
				// summary
				gData[zFP][summary][name] = {}
				gData[zFP][summary][name]["hash"] = hashsummary
				gData[zFP][summary][name]["metrics"] = datasummary
			}
		} catch(e) {
			console.error(e)
		}
		// display
		try {
			for (const d of Object.keys(sDataTemp["display"][scope][number])) {
				let str
				try {
					str = sDataTemp["display"][scope][number][d]
					dom[d].innerHTML = str
				} catch(e) {
					console.error(d, str, e.name, e.message)
				}
			}
		} catch(e) {
			console.error(e)
		}
		let sHash = hash + addButton(0, name, count +" metric"+ (count == 1 ? "" : "s"), "btns")

		// section buttons
			// sDataTemp sorted to sData
		let aBtns = []
		try {
			btnList.forEach(function(item) {
				let btn =''
				if (sDataTemp[item][scope] !== undefined && sDataTemp[item][scope][name] !== undefined) {
					if (sData[item][scope] == undefined) {sData[item][scope] = {}}
					if (sData[item][scope][name] == undefined) {sData[item][scope][name] = {}}
					let typeCheck = typeFn(sDataTemp[item][scope][name], true)
					for (const m of Object.keys(sDataTemp[item][scope][name]).sort()) {
						sData[item][scope][name][m] = sDataTemp[item][scope][name][m]
					}
					let count = Object.keys(sData[item][scope][name]).length
					if (count > 0) {
						let btnText = item
						if ('debug' !== item) {btnText = count +' '+ (count == 1 ? item.slice(0,-1) : item)} // single/plural
						let color = ('alerts' === item) ? 'bad' : 0
						btn = addButton(color, item + name, btnText, 'btns', scope)
						aBtns.push(btn.trim())
					}
				}
			})
			dom[name +'hash'].innerHTML = sHash + aBtns.join('')
		} catch(e) {
			console.error(e)
		}
	})
	if (gRun) {
		// flat + list
		let flat = scope+'_flat', list = scope+'_list'
		gData[zFP][flat] = {}
		gData[zFP][list] = {}
		for (const k of Object.keys(gFlat).sort()) {
			gData[zFP][flat][k] = gFlat[k]
			gData[zFP][metriclist].push(k) // metric list
		}
		for (const k of Object.keys(gList).sort()) {gData[zFP][list][k] = gList[k]}
		// recalculate overlayCharLen for cached big jsons
		try {
			// at a minimum this is 10 chars "0, 0, 0, 0" all platforms/engines
			let target = dom.position_screen
			overlayCharLen = target.offsetWidth/target.innerText.length
		} catch(e) {
			overlayCharLen = 7
			console.error(e)
		}
		// cache big json displays
		sDataTemp['cache'] = {}
		sDataTemp['cache'][scope] = json_highlight(gData[zFP][scope])
		sDataTemp['cache'][flat] = json_highlight(gData[zFP][flat])
	}
	if (gRun || 'misc' == sectionMap[section]) { // cache misc
		sDataTemp['cache'][scope +'_misc'] = json_highlight(gData[zFP][scope]['misc'])
	}
	if (gRun || 'elements' == sectionMap[section]) { // cache elements
		sDataTemp['cache'][scope +'_elements'] = json_highlight(gData[zFP][scope]['elements'])
	}

}

/*** RECORD ***/

function addButton(color, name, text = 'details', btn = 'btnc', scope = isScope) {
	if ('' == text) {text = 'details'}
	return " <span class='btn"+ color +' '+ btn +"' onClick='metricsShow(`"+ name +"`,`" + scope +"`)'>["+ text +"]</span>"
}

function addBoth(section, metric, str, btn ='', notation ='', data ='', isLies = false, donotuse ='x') {
	//if ('x' !== donotuse) {console.log(metric, 'extra paramater passed')}
	if (undefined == str) {str += ''}
	let display = str
	// check: errors can't be lies
	if (data == zErr || data == zErrLog || data == zErrShort) {
		isLies = false
		let sectionName = sectionMap[section]
		// instead of logging errors in each function add them here
		if (data == zErrLog || data == zErrShort) {
			// 186 errors: 82e9678e (runST + runSI)
			// 190 errors: 4440a20a (+ runSE)
			display = log_error(section, metric, str)
			if (data == zErrShort) {display = zErr}
			data = zErr
		}
	}
	// check: non obj can't have btns
	if ('object' !== typeof data && '' !== btn) {
		let typeCheck = typeFn(data, true), value
		if ('object' !== typeCheck && 'array' !== typeCheck) {btn =''}
	}
	addDisplay(section, metric, display, btn, notation, isLies)

	// data = FP: if missing we use str/ which also doubles as our hash for objects
	if ('' == data || undefined == data) {data = str}
	addData(section, metric, data, str, isLies)
}

function addData(section, metric, data, hash ='', isLies = false, donotuse ='x') {
	//if ('x' !== donotuse) {console.log(metric, 'extra paramater passed')}
	// check: basic mode/errors can't be lies
	if (!isSmart || data == zErr) {isLies = false}
	let typeCheck = typeFn(data, true), value
	if ('object' === typeCheck || 'array' === typeCheck) {
		addDetail(metric, data)
		value = {'hash': hash, 'metrics': data}
	} else {
		value = data
	}
	sDataTemp[zFP][isScope][section][metric] = isLies ? zLIE : value
	if (isLies) {
		// don't add spoofed domrect data
		let aIgnore = ['element_font','element_forms','element_lang','element_math','element_other','glyphs']
		if (aIgnore.includes(metric)) {value = zLIE}
		log_known(section, metric, value)
	}
}

function addDisplay(section, metric, str ='', btn ='', notation ='', isLies = false, donotuse ='x') {
	//if ('x' !== donotuse) {console.log(metric, 'extra paramater passed')}

	// check: basic mode can't be lies or have notation
	if (!isSmart) {isLies = false; notation =''}
	// style lies + ensure lies cannot be good health
	if (isLies) {
		str = "<span class='lies'>"+ str +"</span>"
		notation = notation.replace("class='good'", "class='bad'")
		notation = notation.replace(tick, cross)
	}
	let newstr = str +''
	if (isSmart && !isLies && 8 == newstr.length && !newstr.includes(' ')) { // limit to hopefully just hashes
		if (newstr.includes('6') && newstr.includes('7')) {
			if (newstr.indexOf('6') < newstr.indexOf('7')) {
				newstr = newstr.replace('7','<span class="s67 s' + section +'">7</span>')
				newstr = newstr.replace('6','<span class="s67 s' + section +'">6</span>')
			}
		}
	}
	if ('manual' == isScope) {
		sDataTemp['display'][isScope][metric] = newstr + btn + notation
		return
	}
	sDataTemp['display'][isScope][section][metric] = newstr + btn + notation
	// global
	if (gRun && '' !== notation) {
		if (notation.includes("class='healthsilent'")) {

		} else if (notation.includes("class='health")) {
			// health: just grab pass/fail
			// was using includes('>'+ tick +'<') etc
			let isPass
			if (notation.includes("class='good") || notation.includes("class='btngood")) {
				isPass = true
			} else if (notation.includes("class='bad") || notation.includes("class='btnbad")) {
				isPass = false
			}
			if (isPass !== undefined) {
				gData['health'][isScope +'_collect'][metric] = [sectionMap[section], isPass]
			}
		}
		// slider
			// bb_slider_red is both health + slider, so we have to check every notation
		if (isBB) {
			let isSlider = ''
			if (notation.includes('Safer')) {isSlider = 'safer'
			} else if (notation.includes('Standard')) {isSlider = 'standard'
			} else if (notation.includes('Slider')) {isSlider = 'fail'}
			if ('' !== isSlider) {
				// clean up names
				let oSlider = {
					'element_math': 'mathml',
					'font_support_graphite_test': 'graphite',
					'ion_jit': 'ion_and/or_jit',
					'svg_enabled': 'svg',
					'wasm': 'wasm',
					'webgl_context': 'webgl',
				}
				gData['health'][isScope +'_collect_slider'][oSlider[metric]] = [isSlider, str]
			}
		}
	}
}

function addDetail(metric, data, scope = isScope) {
	if (sDetail[scope] == undefined) {sDetail[scope] = {}}
	sDetail[scope][metric] = data
	if (gRun) {addTiming(metric)}
}

function addTiming(metric) {
	let remainder = gCountTiming % 8, key, value
	if (0 == gCountTiming % 5) {
		// get extra dates
		try {gData.timing['date'].push((new Date())[Symbol.toPrimitive]('number'))} catch(e) {}
	}
	try {
		if (0 == remainder) {
			key = 'exslt'
			if (!isXSLT) {throw zSKIP}
			const xslText = '<xsl:stylesheet version="1.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform"'
				+' xmlns:date="http://exslt.org/dates-and-times" extension-element-prefixes="date"><xsl:output method="html"/>'
				+' <xsl:template match="/"><xsl:value-of select="date:date-time()" /></xsl:template></xsl:stylesheet>'
			const doc = (new DOMParser).parseFromString(xslText, "text/xml")
			let xsltProcessor = new XSLTProcessor
			xsltProcessor.importStylesheet(doc)
			let fragment = xsltProcessor.transformToFragment(doc, document)
			value = (fragment.childNodes[0].nodeValue).slice(0,-6)
		} else if (1 == remainder || 5 == remainder) {
			key = 'now'; value = performance.now()
		} else if (2 == remainder) {
			key = 'currenttime'; value = gTimeline.currentTime
		} else if (3 == remainder) {
			key = 'timestamp'; value = new Event('').timeStamp
		} else if (4 == remainder) {
			key = 'date'
			value = (new Date())[Symbol.toPrimitive]('number')
		} else if (6 == remainder) {
			performance.mark('a')
		} else if (7 == remainder) {
			key = 'instant'
			value = Temporal.Now.instant().toString()
		}
		if (undefined !== key) {
			if (runST) {value = undefined}
			gData.timing[key].push(value)
		}
	} catch(e) {
		gData.timing[key] = e+''
	}
	gCountTiming++
}

function addTimings() {
	// get first and final values for each to ensure a max diff
	try {gData.timing['now'].push(performance.now())} catch(e) {}
	try {gData.timing['timestamp'].push(new Event('').timeStamp)} catch(e) {}
	try {gData.timing['date'].push((new Date())[Symbol.toPrimitive]('number'))} catch(e) {}
	try {gData.timing['instant'].push(Temporal.Now.instant().toString())} catch(e) {}
	try {
		if (0 == gCountTiming) {gTimeline = new DocumentTimeline()}
		gData.timing['currenttime'].push(gTimeline.currentTime)
	} catch(e) {}
	try {
		if (0 == gCountTiming) {performance.clearMarks('a')}
		performance.mark('a')
	} catch(e) {}
	if (0 == gCountTiming) {
		addTiming('start') // adds first exslt
	}
}

function log_alert(section, metric, alert, scope = isScope, isOnce = false) {
	if ('string' !== typeof section) {section = sectionMap[section]}
	let key = 'alerts'
	if (gRun && isOnce) {
		key += 'once'
		//if (gData[key][scope] == undefined) {gData[key][scope] = {}}
		if (gData[key][scope][section] == undefined) {gData[key][scope][section] = {}}
		gData[key][scope][section][metric] = alert
	} else {
		if (sDataTemp[key][scope] == undefined) {sDataTemp[key][scope] = {}}
		if (sDataTemp[key][scope][section] == undefined) {sDataTemp[key][scope][section] = {}}
		sDataTemp[key][scope][section][metric] = alert
	}
}

function log_debug(section, title, info, scope = isScope, isOnce = false) {
	if ('string' !== typeof section) {section = sectionMap[section]}
	let key = 'debug'
	if (gRun && isOnce) {
		key += 'once'
		//if (gData[key][scope] == undefined) {gData[key][scope] = {}}
		if (gData[key][scope][section] == undefined) {gData[key][scope][section] = {}}
		gData[key][scope][section][title] = info
	} else {
		if (sDataTemp[key][scope] == undefined) {sDataTemp[key][scope] = {}}
		if (sDataTemp[key][scope][section] == undefined) {sDataTemp[key][scope][section] = {}}
		sDataTemp[key][scope][section][title] = info
	}
}

function log_error(section, metric, error = zErr, scope = isScope, isOnce = false) {
	if ('string' !== typeof section) {section = sectionMap[section]}
	if ('' == error || null == error || undefined == error) {error = zErr} else {error += ''}
	// trim display errors
	let isShorten = false
	let aShortenStart = ['audio_can','audio_get','textmetri','video_can','video_get']
	let aShortenMatch = []
	let len = isDesktop ? 50 : 25
	if (aShortenStart.includes(metric.slice(0,9)) || aShortenMatch.includes(metric)) {
		isShorten = true
		len = 25
	}
	let key = 'errors'
	// collect
	if (gRun && isOnce) {
		key += 'once'
		if (gData[key][scope] == undefined) {gData[key][scope] = {}}
		if (gData[key][scope][section] == undefined) {gData[key][scope][section] = {}}
		gData[key][scope][section][metric] = error
	} else {
		if (sDataTemp[key] == undefined) {sDataTemp[key] = {}}
		if (sDataTemp[key][scope] == undefined) {sDataTemp[key][scope] = {}}
		if (sDataTemp[key][scope][section] == undefined) {sDataTemp[key][scope][section] = {}}
		sDataTemp[key][scope][section][metric] = error
	}
	// trim if required + return
	// is aLen25 and android, just display zErr
	if (!isDesktop && isShorten) {
		error = zErr
	} else if (error.length > len) {
		error = error.slice(0,len-3) +'...'
	}
	return error
}

function log_known(section, metric, data, scope = isScope) {
	if (!isSmart) {return data}
	let key = 'lies'
	if ('string' !== typeof section) {section = sectionMap[section]}
	if (sDataTemp[key][scope] == undefined) {sDataTemp[key][scope] = {}}
	if (sDataTemp[key][scope][section] == undefined) {sDataTemp[key][scope][section] = {}}
	if (undefined == data) {
		if (undefined !== sDetail[scope][metric]) {data = sDetail[scope][metric]}
	}
	sDataTemp[key][scope][section][metric] = data
	// color
	return "<span class='lies'>"+ data +"</span>"
}

function log_perf(section, metric ='', time1, time2, extra) {
	if (!isPerf) {return}
	if ('string' !== typeof section) {section = sectionMap[section]}
	let tEnd = performance.now()
	let str = '' === metric ? section : metric +': '+ section

	// GLOBAL
	if (gRun || str.includes(SECTNF)) {
		gData.perf.push([3, str, time1, tEnd, extra])
		return
	}
	// SECTION RERUNS
	if (str.includes(SECTP)) {return} // ignore prereq
	let type = sectionNames.includes(str) ? 2 : 3
	time2 = tEnd - gt0
	time1 = (2 === type) ? time2 : tEnd - time1
	sDataTemp.perf.push([type, str, time1, time2, extra])
}

function log_section(name, time, scope = isScope) {
	let t0 = nowFn()
	let nameStr = "number" === typeof name ? sectionMap[name] : name
	if (gRun) {gData["perf"].push([2, nameStr, time, t0])}
	if (nameStr == SECTP) {return}
	//console.log(name, nameStr)

	// SECTION RERUNS
	if (!gRun) {
		log_perf(nameStr,'', time)
		output_section(name, scope)
		outputPostSection(name) // trigger nonFP	
		gClick = true
		return
	}

	// GLOBAL
	gCount++

	//console.log(sectionMap[name], gCount ,"/", gSectionsExpected)
	if (gCount == gSectionsExpected) {
		// NoScript can be slow - check quirks mode at the end - we only need do this once
		if (gLoad) {
			try {if ('CSS1Compat' !== document.compatMode) {run_block('quirks'); return}} catch(e) {}
		}

		gt1 = gt0
		if (isPerf) {dom.perfAll = " "+ (performance.now()-gt0).toFixed(isDecimal ? 2 : 0) +" ms"}
		output_section("all", scope)

		// FP
		try {
			let metricCount = Object.keys(gData[zFP][scope +"_flat"]).length
			let color = (metricCount == expectedMetrics || sectionIgnore.length) ? 0 : 'red' // use red to override color in basic mode
			
			let btnPart1 = addButton(color, zFP, metricCount)
			btnPart1 = btnPart1.replace(']','')	+'<span style="letter-spacing: -0.2em"> </span>'
			dom[scope +'hash'].innerHTML = mini(gData[zFP][scope]) + btnPart1
				+ addButton(0,'fingerprint_metrics', 'metrics').replace('[','')
		} catch(e) {
			console.log(e)
		}

		let aBtns = []
		try {
			btnList.forEach(function(item) {
				let total = 0, oFlat = {}, oSummary = {}
				// propagate sData to gData
				if (sData[item][scope] !== undefined) {
					if (gData[item][scope] == undefined) {
						gData[item][scope] = {}
					}
					for (const s of Object.keys(sData[item][scope]).sort()) {
						// everything is already sorted
						gData[item][scope][s] = sData[item][scope][s]
						total += Object.keys(sData[item][scope][s]).length
						for (const k of Object.keys(sData[item][scope][s])) {
							let tmpData = sData[item][scope][s][k]
							let value = ('object' == typeof tmpData && tmpData !== null ? sData[item][scope][s][k]['hash'] : sData[item][scope][s][k])
						}
					}
				}
				if (total > 0) {
					let btnText = item
					if ('debug' !== item) {btnText = total +" "+ (total == 1 ? item.slice(0,-1) : item)} // single/plural
					let color = ('alerts' === item) ? 'bad' : 0
					aBtns.push(addButton(color, item, btnText, 'btnc', scope))
				}
			})
		} catch(e) {
			console.error(e)
		}
		dom[scope +"btns"].innerHTML = aBtns.join("")

		// prototype/proxy
			// ToDo: isTB health
		let protoDisplay = zNA
		if (isProtoProxy) {
			protoDisplay = 'none'
			let propsCount = gData[SECT97].length
			let protoCount = (Object.keys(gData[SECT98]).length)
			let proxyCount = gData[SECT99].length
			if (protoCount + proxyCount > 0) {
				let aStr = []
				if (protoCount > 0) {aStr.push(mini(gData[SECT98]) + addButton(0, SECT98, protoCount))}
				if (proxyCount > 0) {aStr.push(mini(gData[SECT99]) + addButton(0, SECT99, proxyCount))}
				protoDisplay = aStr.join(" ")
			}
			protoDisplay += ' from '+ addButton(0, SECT97, propsCount)
		}
		dom.protohash.innerHTML = protoDisplay

		output_health(scope)

		// trigger nonFP
		outputPostSection("all")
		gLoad = false
		gClick = true
	}
}

/*** RUN ***/

function countJS(item) {
	jsFiles++
	if (1 == jsFiles) {
		// block quirks mode e.g. caused by NoScript
		try {if ('CSS1Compat' !== document.compatMode) {run_block('quirks'); return}} catch(e) {}
		// block if iframed
		if (window.location !== window.parent.location) {run_block('iframe'); return}
		// block if insecure as this produces very different results e.g. some APIs require secure
			// gecko diffs include 14 navigator keys, 100+ window props, and 7 permissions
		if (!isFile && 'https:' !== location.protocol) {run_block('insecure'); return}
		// non-gecko
		if (!isGecko) {
			if (isEngineBlocked) {
				run_block('upgrade'); return // min spec on known non-geckos not met
			} else if (!isAllowKnown && !isUndefined || isUndefined && !isAllowUndefined) {
				// non-geckos not allowed || undefined engines not allowed
				run_block(isEngine +' engine'); return
			}
		}
		// update tooltip
		if (undefined !== isStylesheet) {
			try {
				let items = document.getElementsByClassName('cssrange')
				for (let i=0; i < items.length; i++) {items[i].innerHTML = 'range '+ isStylesheet}
			} catch(e) {}
		}
		// set src's for our l10n iframe tests
			// setting these inline can cause the wrong contentDocument in the wrong iframes
			// it's almost random like some sort of race with different results in android vs windows - WTF!!
			// Switching the element order in html (with inline src and not by JS) I can replicate these
			// mismatched contents in both windows and android. Only setting them via JS are we always correct
			// jesus says: WT actual F
		if (isGecko) {
			try {dom.tzpInvalidImage.src = 'images/InvalidImage.png'} catch(e) {}
			try {dom.tzpScaledImage.src = 'images/ScaledImage.png'} catch(e) {}
			try {dom.tzpXMLunstyled.src = 'xml/xmlunstyled.xml'} catch(e) {}
			try {dom.tzpXSLT.src='xml/xslterror.xml'} catch(e) {} // in FF134 or lower this breaks devtools: oh dear, what a shame
		}
		get_isVer('isVer') // if version PoCs don't touch the dom this is fine here: required for isTB
		get_isSystemFont()
		return
	} else if (jsFiles === jsFilesExpected) {
		// block: quirks, iframe, insecure, upgrade required, !isAllowKnown, isUndefined | also if gecko is below min version
		if (isStop) {return}
		// otherwise not blocked
		isBlock = false
		// tidy up metric overlay symbols to match global symbol used
		dom.overlay_tick.innerHTML = tick +' '
		dom.overlay_cross.innerHTML = cross +' '
		gData['perf'].push([1, 'RUN ONCE', nowFn()])
		Promise.all([
			get_isBB('isBB'),
			get_isFileSystem('isFileSystem'),
			get_isAutoplay('getAutoplayPolicy'),
		]).then(function(){
			// 140+ notations: if isBB then block FPP notations & vice versa
			isFPPFallback = !isBB
			Promise.all([
				get_isOS('isOS')
			]).then(function(){
				get_isBrave('isBrave') // uses isOS

				// tweak monospace size
					// ToDo: this is bad design: we need a better way to get nice consistent sizes across
					// TB vs linux vs other linux vs other platforms
				/*
				if ('windows' == isOS) {
					try {
						document.body.style.setProperty('--txtSize', '12px')
						document.body.style.setProperty('--txtSizeBigger', '24px')
					} catch(e) {console.log(e)}
				}
				//*/
				// do once
				dom.tzpPointer.addEventListener('pointerdown', (event) => {outputUser('pointer_event', event)})
				dom.tzpPointer.addEventListener('pointerrawupdate', (event) => {get_isPointerRawUpdate(event)})

				if (isDesktop) {
					document.addEventListener('keydown', metricsEvent)
					// hide TextAutosize
					try {
						dom.tzpTextAutosizeNo.style.display = 'none'
						dom.tzpTextAutosizeYes.style.display = 'none'
					} catch(e) {}
				} else {
					dom.metricDownload.innerHTML = '[ &#8595; ]'
					showhide('A','table-row')
					// A1 inner_document: html class hidden - only used by android
					// add class togS so it shows when expanding, remove hidden class
					dom.A1.classList.add('togS')
					dom.A1.classList.remove('hidden')
					// hide and remove togS on the entire viewport section + also window.inner - not used by android
					// + visualViewportScale + window_scrollbar
					let items = document.getElementsByClassName('A2')
					for (let i=0; i < items.length; i++) {
						items[i].classList.remove('togS')
						items[i].classList.add('hidden')
					}
					// hide console button in overlay: width is a premium
					dom.metricsConsole.classList.add('hidden')
				}
				window.addEventListener('message', (event) => {
					try {
						if (event.data.type === 'dataURI') {
							isDataURI = event.data.data
							//console.log(isDataURI)
						}
					} catch(e) {}
				})
				Promise.all([
					get_isFontDelay(), // determine if we need to delay BB for font.vis and async font fallback
				]).then(function(){
					outputSection('load')
				})
			})
		})
	}
}

function outputPostSection(id) {
	if (gLoad) {setRandomEmoji()}
	if ("all" !== id) {
		output_perf(id)
	}
	if ("number" === typeof id) {id = sectionMap[id]}
	if (gRun) {gData["perf"].push([1, SECTNF, nowFn()])}
	let isLog = gRun // push perf
	gRun = false // stop collecting

	if (id == "storage") {
		test_worker(isLog)
		test_worker_service(isLog) // doesn't return
		test_worker_shared(isLog)
		test_idb(isLog)
	} else if (id == "agent") {
		get_agent_iframes(isLog)
		get_agent_workers()
	} else if (id == "all") {
		test_worker_service(isLog) // doesn't return
		Promise.all([
			test_worker(isLog),
			test_worker_shared(isLog),
			test_idb(isLog),
			get_agent_iframes(isLog),
			get_agent_workers(),
		]).then(function(){
			output_perf(id)
		})
	}
}

function outputSection(id, isResize = false) {
	if (isBlock || !gClick) {
		output_perf('all')
		return
	}

	// set the onion skin pattern background if TB and dark
	// if MB swap kit for cookie
	// set basic mode if required
	if (gLoad) {
		try {
			if (isTB && 'android' !== isOS) {
				let target = document.body
				let bgcolor = window.getComputedStyle(target).getPropertyValue('background-color')
				if ('rgb(22, 27, 34)' == bgcolor) {
					target.classList.add('tzpBody')
				} else {
					target.classList.remove('tzpBody')
				}
			} else if (isMB) {
				dom.overlaykit.style.backgroundImage ='url("images/mullvad.svg")'
				dom.overlaykit.style.height ='60px'
				dom.overlaykit.style.top ='88%'
			} else if (!isGecko) {
				// gecko is already handled
					// notate other engines as we like to distinguish them from basic mode
					// e.g. to explain canvas results
				let modeStr = isBraveSmart ? 'brave' : 'basic'
				if ('basic' == modeStr) {
					dom.basiccanvas.innerHTML = ' In <u>basic mode</u> only some checks may apply.'
				}
				run_basic(modeStr)
			}
		} catch(e) {}
	}

	// reset scope
	isScope = zDOC
	if ('load' == id) {
		// set sectionOrder/Names/Nos
		let tmpObj = {}
		for (const k of Object.keys(sectionMap)) {sectionNos[sectionMap[k]] = k; tmpObj[sectionMap[k]] = k; sectionNames.push(sectionMap[k])}
		for (const n of Object.keys(tmpObj).sort()) {sectionOrder.push(tmpObj[n])}
		sectionNames.sort()
	}

	gClick = false
	let delay = 100
	// reset
	if ('load' == id || 'all' == id) {
		if (isGecko && isSymbolsRandom > 0) {
			// 0 = off, 1 = gLoad only, 2 = every full FP
			if (gLoad || 2 == isSymbolsRandom) {setSymbolsRandom()}
		}
		// show hide sections
		let sState = mini(sectionIgnore)
		if (sState !== sectionState) {
			console.log('hiding these sections', sectionIgnore)
			sState = sectionState
			for (const n of Object.keys(sectionNos)) {
				if (undefined !== sectionNos[n]) {
					let tbltarget = dom['tb'+ sectionNos[n]]
					if (sectionIgnore.includes(n)) {
						tbltarget.classList.add('hidden')
					} else {
						tbltarget.classList.remove('hidden')
					}
				}
			}
		}

		// gData
		if (runSG) {
			log_error('a', 'd', '4', isScope, true)
			log_error('_a', 'a', '1', isScope, true)
			log_error(2, 'z', '9', isScope, true)
			log_error(2, 'y', '8', isScope, true)
			log_error(SECTG, 'c', '3', isScope, true)
			log_error(SECTG, 'b', '2', isScope, true)
			log_alert(5, 'z', "p", isScope, true)
			log_alert(5, '_a', "t", isScope, true)
			log_alert(5, 'm', "z", isScope, true)
		}
		gData[zFP] = {'document': {}}
		gData.health = {'document_collect': {}, 'document_collect_slider': {}}
		gTiming.forEach(function(item){gData.timing[item] = []})
		btnList.forEach(function(item){gData[item] = {}})
		if (!gLoad) { // don't wipe gLoad perf
			gData['perf'] = []
		}
		// sData
		sData = {
			'fingerprint': {'document': {}}
		}
		// sDataTemp
		sDataTemp = {
			'display': {'document': {}},
			'fingerprint': {"document": {}},
			'perf': [],
		}
		btnList.forEach(function(item){
			sData[item] = {'document': {}}
			sDataTemp[item] = {'document': {}}
		})
		for (const name of Object.keys(sectionMap)) {
			let sectionName = sectionMap[name]
			sDataTemp[zFP][isScope][name] = {}
			sDataTemp['display'][isScope][name] = {}
		}
		// sDetail
		sDetail = {'document': {'lookup': {}}, 'manual': {}}
	}

	if ('load' == id) {
		// skip clear/reset
		id = 'all'
		delay = 0
	} else if ('all' == id) {
		gRun = true
		// clear
		let items = document.getElementsByClassName('c')
		for (let i=0; i < items.length; i++) {items[i].innerHTML = '&nbsp'}
		/* we have none
		items = document.getElementsByClassName('cssc') // inline css notations we don't want to add an empty space
		for (let i=0; i < items.length; i++) {items[i].innerHTML = ''}
		*/
		items = document.getElementsByClassName('gc') // user actions
		for (let i=0; i < items.length; i++) {items[i].innerHTML = '&nbsp'}
		// reset global
		gCount = 0
		get_isDevices() // non gLoad warmup
	} else {
		// convert section name to number if required
		if ('string' == typeof id) {if (undefined !== sectionNos[id]) {id = sectionNos[id] * 1}}
		// clear section data
		let name = sectionMap[id]
		try {sData[zFP][isScope][name] = {}} catch(e) {}
		try {sDataTemp[zFP][isScope][id] = {}} catch(e) {}
		try {sDataTemp['display'][isScope][id] = {}} catch(e) {}
		btnList.forEach(function(item){
			try {sData[item][isScope][name] = {}} catch(e) {}
			try {sDataTemp[item][isScope][name] = {}} catch(e) {}
		})
		if (!isResize) {
			let tbl = dom['tb'+ id]
			tbl.querySelectorAll(`.c`).forEach(e => {e.innerHTML = '&nbsp'})
			tbl.querySelectorAll('span.cssc').forEach(e => {e.innerHTML = ''})
		} else {
			dom['screen_dataURIs_match'].innerHTML = ''
		}
		gRun = false
	}

	var promiseSection = async function(x, runtotal) {
		let n = Number.isInteger(x) ? x : sectionNos[x]
		if (gRun) {
			// show progress: blink has some horrible bottlenecks if cold
			let progress = 'running '+ (runtotal+'').padStart(2,' ') +' of '+ gSectionsExpected +' | '+ sectionMap[n]
			dom.documenthash.innerHTML = '<span class="spaces">     ' + progress +'</span>'
			//console.log(progress)
		}
		if (n == 1) { return(outputScreen(isResize))}
		if (n == 2) { return(outputAgent())}
		if (n == 3) { return(outputFD())}
		if (n == 4) { return(outputRegion())}
		if (n == 5) { return(outputHeaders())}
		if (n == 6) { return(outputStorage())}
		if (n == 7) { return(outputDevices())}
		if (n == 9) { return(outputCanvas())}
		if (n == 10) { return(outputWebGL())}
		if (n == 11) { return(outputAudio())}
		if (n == 12) { return(outputFonts())}
		if (n == 13) { return(outputMedia())}
		if (n == 14) { return(outputCSS())}
		if (n == 15) { return(outputElements())}
		if (n == 16) { return(outputSecurity())}
		if (n == 17) { return(outputTiming())}
		if (n == 18) { return(outputMisc())}
	}

	function output() {
		if ('all' == id) {
			if (!gLoad) {
				gCountTiming = 0 // reset
				addTimings()
			}
			// run sequentially awaiting each before running the next
			// order: use number or section name
			let order = [
				2, 1, 5, 14, // fast
				'canvas',
				'elements',
				'storage', // little slow: cache + permissions
				'misc',
				'audio',
				'webgl',
				'fonts', // allow time for font fallback
				'region', // allow time for iframe assets
				'devices', // allow time for isDevices
				'codecs', // don't let anything else hold it up: it's slow on blink first run in a cold session
					// and the gecko timeout is a bottleneck + we want to be able to set that as low as possible
				16, // security
				3, // allow time for os font
				17 // timing last: uses data collected during gRun
			]
			let runtotal = 0
			const forEachSection = async (iterable, action) => {
				for (const n of iterable) {
					runtotal++
					let t0 = nowFn()
					await promiseSection(n, runtotal)
					let x = Number.isInteger(n) ? n : sectionNos[n] * 1
					log_section(x, t0)
				}
			}
			forEachSection(order, promiseSection)
		} else {
			gt0 = nowFn() // single section timer
			Promise.all([
				promiseSection(id)
			]).then(function(){
				log_section(id, gt0, isScope, isResize)
			})
		}
	}

	// set isXSLT which we need before we start any timing measurements
	get_isXSLT()
	// reset smarts
	smartFn('final')
	// set isBBESR: some health checks we only want to do if it's worthwhile
		// android and alpha are moving to RR and it's not feasible to keep up with per release changes
		// and alpha is based on beta with pref flips yet to ride the train
	isBBESR = false
	if (isSmart && isBB && isBBVer.includes(isVer) && isBBPlatform.includes(isOS)) {
		isBBESR = true
	}

	if (!isSmart) {isBBESR = false}

	let enforcedDelay = 0
	if (gLoad) {
		// preload fake images for non-gecko so it already knows the image is not found when zooming
		if (!isGecko) {
			let imgstr = ''
			for (let x = 3; x < 41; x++){imgstr += '<img src="' + (x +'').padStart(2,0) +'.png">'}
			dom.tzpImages.innerHTML = imgstr
		}
		// initiate timings
		gCountTiming = 0
		addTimings()
		// force an initial delay regardless | moreso if it it's BB with font.vis
		// e.g. some extensions can be slow to inject etc
		// e.g. will help with resources such as XML/images etc
		enforcedDelay = isFontDelay ? 3500 : (isFile && isGecko ? 0 : 1500)
	}
	//if (gLoad) {enforcedDelay = 1200}
	if (enforcedDelay > 0) {
		delay = 0
		let msg = isFontDelay ? 'async font fallback' : ''
		let padLength = (enforcedDelay+'').length
		if (isFontDelay) {dom.protohash.innerHTML = '<span class="spaces">     awaiting '+ msg}
		let t0 = nowFn(), increment = 16 // 5 is too fast to read
		function countdown() {
			addTiming() // add loads of various timing measurements during our delay
			let timetaken = Math.floor(nowFn() - t0)
			if (timetaken > enforcedDelay) {
				dom.protohash.innerHTML = ''
				clearInterval(timer)
				log_perf(SECTG, 'enforced delay', t0,'', msg)
				proceed()
			} else {
				let remainder = enforcedDelay - timetaken
				if (remainder > (increment * 2)) {
					remainder ='<span class="spaces">     running in ... ' + (remainder+'').padStart(padLength) +' ms</span>'
				} else (remainder = '')
				dom.documenthash.innerHTML = remainder
			}
		}
		let timer = setInterval(countdown, increment)
	} else {
		proceed()
	}

	function proceed() {
		setTimeout(function() {
			get_isPerf()
			if (gRun) {gData['perf'].push([1, 'DOCUMENT START', nowFn()])}
			gt0 = nowFn()
			Promise.all([
				get_isDomRect(),
				get_isAudioNoise(id),
				outputPrototypeLies(isResize),
				get_isDataURI(),
			]).then(function(){
				if (gClear) { // default true
					if (isBB && 'all' == id || !isGecko) {console.clear()}
				}
				log_section(SECTP, gt0)
				// WTF NoScript! sometimes we have to catch this later
				try {if ('CSS1Compat' !== document.compatMode) {run_block('quirks'); return}} catch(e) {}
				output()
			})
		}, delay)
	}
}

function run_immediate() {
	get_isPerf()
	let t00 = nowFn()
	get_isVer_lookups()

	zErrLog = rnd_string()
	zErrShort = rnd_string()
	gData['perf'].push([1, 'IMMEDIATE', t00])
	isFile = 'file:' == location.protocol

	Promise.all([
		get_isGecko('isGecko') // calls get_isIonJIT
	]).then(function(){
		if (!isGecko) {
			// get engine regardless
			get_isEngine('isEngine')
			// return if we're going to block it
			if (!isAllowKnown && !isUndefined || isUndefined && !isAllowUndefined) {
				return
			}
		}
		// recursion
		get_isRecursion()
		if (isGecko) {
			// this can take 100+ms, but we have an enforced delay _and_ feature
			// is the 2nd to last section to run
			get_isArchWebGPU('isArchWebGPU')
			// trigger gecko deprecated items. They are recorded regardless of API. The API pref simply allows access to read them
				// https://searchfox.org/firefox-main/source/dom/locales/en-US/dom/deprecations.ftl
			let aItems = [
				'InstallTrigger', // X is deprecated and will be removed in the future. | FF100 1754441
				'fullScreen', // X is deprecated. Use Y instead. | FF65 1504946
				'onmozfullscreenchange', 'onmozfullscreenerror', // X is deprecated
			]
			aItems.forEach(function(n) {try {window[n]} catch(e) {}})
			try {document.releaseCapture()} catch(e) {} // FF90 973604 mark set/releaseCapture() as deprecated
				// X is deprecated. Use Y instead. For more help
			try {screen.mozOrientation} catch(e) {} // FF147 2003169 deprecate mozOrientation
				// X attribute is deprecated and will be removed in the future.
		}
		// set isProtoProxy on known engines
		isProtoProxy = isUndefined ? false : true

		// expand css, record stylesheet info
		get_isStylesheet(7680)
		// storage warm ups
		get_isFileSystem('isFileSystem', true)
		try {window.caches.keys()} catch(e) {}
		// get some usage into storage estimate
		if (isBlink) {
			try {
				let t1 = nowFn()
				let rndStr = rnd_string()
				let openIDB = indexedDB.open(rndStr +'_warmup_idb')
				// create
				openIDB.onupgradeneeded = function(event){
					let dbObject = event.target.result
					let dbStore = dbObject.createObjectStore(rndStr, {keyPath:'id'})
				}
				openIDB.onsuccess = function(event) {
					let dbObject = event.target.result
					// start
					let dbTx = dbObject.transaction(rndStr, 'readwrite')
					let dbStore = dbTx.objectStore(rndStr)
					// add
					dbStore.put({id: rndStr, value: rndStr})
					// close
					dbTx.oncomplete = function() {dbObject.close()}
					log_perf(SECTG, 'storage.usage', t1)
				}
			} catch(e) {}
			/* test if this warms up prompts
			let aPrompt = ['LanguageDetector','LanguageModel','Proofreader','Rewriter','Summarizer','Translator','Writer']
			aPrompt.forEach(function(item){
				if (undefined !== window[item]) {
					try {
						let opt = 'Translator' == item ? {sourceLanguage: 'en', targetLanguage: 'fr'} : undefined
						window[item].availability(opt)
					} catch(e) {}
				}
			})
			//*/
		}
		// other warm ups
		get_isDevices()
		// speech
		try {
			if (undefined !== window.speechSynthesis) {
				// speech: AFAICT gecko requires getVoices before onchange
				get_isVoices()
				// voices are loaded async to the page | right now it's empty
				// now we want to rerun when tghe voices load
				if (undefined !== speechSynthesis.onvoiceschanged) {
					speechSynthesis.onvoiceschanged = get_isVoices;
				}
			}
		} catch(e) {}

		try {
			const config = {initDataTypes: ['cenc'], videoCapabilities: [{contentType: 'video/mp4;codecs="avc1.4D401E"'}]}
			navigator.requestMediaKeySystemAccess('org.w3.clearkey', [config]).then((key) => {}).catch(function(e){})
		} catch(e) {}
		try {
			let warm = Intl.DateTimeFormat().resolvedOptions()
			warm = Intl.DateTimeFormat(undefined, {timeZone: 'Europe/London', timeZoneName: 'shortGeneric'}).format(new Date)
			warm = new Intl.NumberFormat(undefined, {notation: 'compact'}).format(1)
			warm = new Intl.NumberFormat(undefined, {style: 'unit', unit: 'hectare'}).format(1)
		} catch(e) {}
		get_isXML()
		get_isArchArray('isArchArray')
		get_isArchString('isArchString')
		try {
			// ensure hevc correctness e.g. see 1972902 fixed by 1974881
				// 1st query on a new session hevc are false positives: a recheck fixes it
			let vCodecs = ['"hev1.1.6.L93.B0"','"hev1.2.4.L120.B0"','"hvc1.1.6.L93.B0"','"hvc1.2.4.L120.B0"']
			let vObj = document.createElement('video')
			vCodecs.forEach(function(item) {let vTest = vObj.canPlayType('video/mp4; codecs='+ item)})
		} catch(e) {}
	})
}

run_immediate()

