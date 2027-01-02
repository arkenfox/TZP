'use strict';

/* SCREEN */

function return_lb(w,h) {
	// LB
	let wstep = 200, hstep = 200, bw = false, bh = false
	if (w < 501) {wstep = 50} else if (w < 1601) {wstep = 200}
	if (h < 501) {hstep = 50} else if (h < 1601) {hstep = 100}
	bw = Number.isInteger(w/wstep)
	bh = Number.isInteger(h/hstep)
	return (bw && bh) ? true : false
}

function return_nw(w,h) {
	// NW
	let wstep = w < 601 ? 50 : 200, hstep = h < 501 ? 50 : 100
	let bw = false, bh = false
	if (w < 1401) {bw = Number.isInteger(w/wstep)}
	if (h < 901) {bh = Number.isInteger(h/hstep)}
	return (bw && bh) ? nw_green : nw_red
}

function get_scr_dataURIs_match(METRIC, isResize) {
	// we only populate isDataURI (prereq) on global or section reruns, we don't do prereqs on
	// resize due to perf | screen is the only section with a resize event and thus we can't incldue
	// dataURI results directly in screen FP metrics, hence a separate dataURI match health metric
	if (isResize) {return}
	try {
		if (false === isDataURI) {throw 'undefined'}
		let oCompare = {}, isDataURIMatch = true
		for (const k of Object.keys(oScreenInfo).sort()) {
			let ctrl = oScreenInfo[k], test = isDataURI[k]
			// temporary undefined workaround until we add checking per metric
			// when collecting each dataURI metric: currently this does not distinguish
			// between uncollected vs the valkue undefined
			if (undefined == test) {test +=''}

			let isMatch = test === ctrl
			if (!isMatch) {
				isDataURIMatch = false
				oCompare[k] = {'control': ctrl, 'dataURI': test, 'match': isMatch}
			} else {
				oCompare[k] = {'match': isMatch, 'value': ctrl}
			}
		}
		// make the notification clickable
		sDetail[isScope][METRIC] = oCompare
		let btncolor = isDataURIMatch ? 'good' : 'bad'
		let btnsymbol = isDataURIMatch ? tick : cross
		if (isSmart) { // notation -> health
			addDisplay(1, METRIC,'','', addButton(btncolor, METRIC, "<span class='health'>"+ btnsymbol +"</span> dataURIs"))
		} else { // display for all engines etc
			addDisplay(1, METRIC, addButton(btncolor, METRIC, btnsymbol +' dataURIs'))
		}
		return
	} catch(e) {
		sDetail[isScope][METRIC] = e+''
		if (isSmart) { // notation -> health
			addDisplay(1, METRIC,'','', sbx+' dataURIs]'+sc)
		} else {
			addDisplay(1, METRIC, sbx+' dataURIs]'+sc)
		}
	}
}

const get_scr_fs_measure = (isElementFS) => new Promise(resolve => {
	// F11: triggered by resize events if in fs
	// fullscreenElement: called on android by outputUserFS
		// i.e isElementFS is only true if android

	if (gFS) {return} // don't run if already running
	gFS = true // set running state
	let delay = 25, max = 40, n = 1 // 40 x 25 = 1sec
	let w, h, firstW, firstH, lastW, lastH
	let target = document.fullscreenElement //, range, data
	let output = isElementFS ? 'fullscreenElement' : 'fsSize'
	dom[output].innerHTML ='' // clear

	function measure() {
		if (isElementFS) {
			// use domrect but fallback to client
			if (isDomRect == -1) {
				w = document.fullscreenElement.clientWidth
				h = document.fullscreenElement.clientHeight
			} else if (isDomRect < 1) {
				let method = measureFn(target, output)
				w = method.width; h = method.height
			}
		} else {
			w = window.innerWidth; h = window.innerHeight
		}
		if (undefined == firstW) {firstW = w; firstH = h} // remember first values
		lastW = w; lastH = h
		return w +' x '+ h
	}
	// initial size
	let size = measure()
	let notation = rfp_red, strSteps = ''
	
	function check_size() {
		clearInterval(checking)
		let len = oDiffs.length
		if (len > 0) {
			let lastValue = oDiffs[len-1]
			let lastSize = lastW +' x '+ lastH
			let stepsTaken = ((lastValue.split(':')[0]) * 1)
			let timeTaken = stepsTaken * delay
			let diff = '[diff: '+ (w - firstW) +' x '+ (h - firstH) +']'
			timeTaken = Math.ceil(timeTaken/50) * 50 // round up in 50s
			size = size + s1 +' &#9654 '+ sc + lastSize
			strSteps = s1 +' <b>[~'+ timeTaken +' ms]</b> '+ sc + diff
		}
		// notate
		if (return_lb(lastW, lastH)) {notation = rfp_green}
		dom[output].innerHTML = size + (isSmart ? notation : '') + strSteps
		//if (isElementFS) {document.exitFullscreen()} // only android can be isElementFS
		gFS = false // reset
		return resolve()
	}

	let current = size, oDiffs = [], nochange = 0
	function build_sizes() {
		if (n >= max) {
			check_size()
		} else {
			// grab changes
			try {
				let newsize = measure()
				if (newsize !== current) {
					nochange = 0
					oDiffs.push(n +':'+ newsize)
					current = newsize
				} else {
					nochange++
					if (nochange > 25) {check_size()} // exit
				}
			} catch(e) {
				check_size()
			}
		}
		n++
	}
	let checking = setInterval(build_sizes, delay)
})

const get_scr_fullscreen = (METRIC, isElementFS) => new Promise(resolve => {
	let oRes = {}
	let cssvalue = getElementProp(1, '#cssDM', METRIC +'_display-mode_css')
	let isErrCss = cssvalue == zErr

	function get_display_mode(item) {
		// https://developer.mozilla.org/en-US/docs/Web/CSS/@media/display-mode
		const item2 = item +'_css'
		let data, isLies = false
		try {
			let aValid = ['browser','fullscreen','miniumal-ui','standalone']
			if (!isGecko) {aValid.push('picture-in-picture','window-controls-overlay')}
			for (let i=0; i < aValid.length; i++) {
				if (window.matchMedia('(display-mode:'+ aValid[i] +')').matches) {data = aValid[i]; break}
			}
			if (runST) {data = undefined} else if (runSL) {data += '_fake'}
			let typeCheck = typeFn(data)
			if ('string' !== typeCheck) {throw zErrType + typeCheck}
			if (isSmart && !isErrCss && data !== cssvalue) {
				log_known(1, METRIC +'_'+ item, data); isLies = true
			}
		} catch(e) {
			log_error(1, METRIC +'_'+ item, e); data = zErr
		}
		addDisplay(1, item, data,'','', isLies)
		oRes[item] = isLies ? zLIE : data
		oRes[item2] = cssvalue
		// get FS measurments if in FS
		if (!isElementFS && 'fullscreen' == data && isDesktop) {
			get_scr_fs_measure(isElementFS)
		} else {
			gFS = false // cancel run state
		}
	}

	// nonGecko boolean vs undefined: i.e a string of "undefined" will be an error
		// note: FF145+ 1989559 marked as deprecated
	let expectedType = isGecko ? 'boolean' : 'undefined'
	// fullScreen
	function get_fullScreen(item) {
		let data, isLies = false
		try {
			data = window.fullScreen
			if (runST) {data = undefined}
			let typeCheck = typeFn(data)
			if (expectedType !== typeCheck) {throw zErrType + typeCheck}
			if ('undefined' == typeCheck) {data += ''}
			// lies
			let boolCss = 'fullscreen' == cssvalue ? true : false
			if (runSL) {data = !boolCss}
			if (isSmart && !isErrCss && boolCss !== data) {
				log_known(1, METRIC +'_'+ item, data)
				isLies = true
			}
		} catch(e) {
			log_error(1, METRIC +'_'+ item, e); data = zErr
		}
		// can't use fullScreen because blink returns window.fullScreen as the element id='fullScreen'
		addDisplay(1, 'window'+ item, data,'','', isLies)
		oRes[item] = isLies ? zLIE : data
	}
	// full-screen-api.enabled
	function get_mozFullScreenEnabled(item) {
		let data
		try {
			data = document.mozFullScreenEnabled
			if (runST) {data = undefined}
			let typeCheck = typeFn(data)
			if (expectedType !== typeCheck) {throw zErrType + typeCheck}
			if ('undefined' == typeCheck) {data += ''}
		} catch(e) {
			log_error(1, METRIC +'_'+ item, e); data = zErr
		}
		addDisplay(1, item, data)
		oRes[item] = data
	}

	// in order so oRes keys = sorted
	get_display_mode('display-mode')
	get_fullScreen('fullScreen')
	get_mozFullScreenEnabled('mozFullScreenEnabled')
	addData(1, METRIC, oRes, mini(oRes))
	return resolve(oRes)
})

const get_scr_measure = (isElementFS) => new Promise(resolve => {
	Promise.all([
		get_scr_mm('measure'),
		get_scr_viewport('sizes_viewport'),
		get_scr_viewport_segments('viewport-segments'),
		get_scr_fullscreen('fullscreen', isElementFS),
	]).then(function(res){
		// get FS status
		let isDisplayFS = 'fullscreen' == res[3]['display-mode']

		let oTmp = {
			screen: {height: {}, width: {}},
			available: {height: {}, width: {}},
			inner: {height: {}, width: {}},
			outer: {height: {}, width: {}},
		}
		// matchmedia
		oTmp.screen.height.media = res[0]['device-height']
		oTmp.screen.width.media = res[0]['device-width']
		oTmp.inner.height.media = res[0].height
		oTmp.inner.width.media = res[0].width
		// test: css/media value is up to 1px higher: we should only allow a lower value
		//oTmp.screen.width.media = res[0]['device-width'] + 1

		// small viewport units
			// desktop: same as viewport element + clientrect but it ignores scollbars, so can
			// add information and is a more precise measurement of matchMedia
			// android: used to calculate dynamic toolbar
		let vpWidth = isViewportUnits.width, vpHeight = isViewportUnits.height
		oTmp.inner.width['svw'] = vpWidth.svw
		oTmp.inner.height['svh'] = vpHeight.svh

		if (isDesktop) {
			// add desktop viewport so it's summarized/notated
			oTmp['viewport'] = res[1]
			// viewport segments
				// at this stage we it's only blink, and we don't distinguish blink desktop vs mobile
				// mobile: this doesn't match the viewport at all
					// the viewport (even ignoring sv,dv,lv diffs) is sized to fit min width, e.g. 500 x 904 (lv) 1.808: 1
					// but segment returns a native res e.g 384 x 695 : 1.809: 1
					// note: 1x1 screen + outer (non-windowed) = 384 x 832 (lv height diff = 72 = is this dynamic toolbar?)
					// ToDo: 1x1 test windowed e.g. on tablet: is this going to match screen or outer or something else
			// display only for now until we can confidently determine mobile vs desktop
			// when we add it, do I need to redorder the object
			let segmentdisplay = 'string' == typeof res[2] ? res[2] : res[2].join(' x ') + s99 +' [info only]'+ sc
			addDisplay(1, 'viewport_segments', segmentdisplay)
		} else {
			// android "document" is an inner size not viewport || calculate get dynamic toolbar
			oTmp.inner.width['document'] = vpWidth.document
			oTmp.inner.height['document'] = vpHeight.document
			// dynamic toolbar: display only (we already have the fp data) - let it NaN for I care
			let strToolbar = (vpWidth.lvw - vpWidth.svw) +' x '+ (vpHeight.lvh - vpHeight.svh)
			let notationTB = isBB ? ('0 x 0' == strToolbar ? bb_green : bb_red) : ''
			sDetail[isScope].lookup['dynamic_toolbar'] = strToolbar
			addDisplay(1, 'dynamic_toolbar', strToolbar, '', notationTB)
			// large viewport units 
			addDisplay(1, 'viewport_large', vpWidth.lvw +' x '+ vpHeight.lvh)
			// sizes_viewport metric (small is already under sizes_inner)
			let newobj = {'height': {'lvh': vpHeight.lvh}, 'width': {'lvw': vpWidth.lvw}}
			addData(1, 'sizes_viewport', newobj, mini(newobj))
		}

		// screen/window
		// order matters: so property targets are correct
		let aList = ['iframe','doc'] // iframe first
		let oList = {
			// screens first
			screen: ['height','width'],
			available: ['availHeight','availWidth'],
			// then windows with inner last
			outer: ['outerHeight','outerWidth'],
			inner: ['innerHeight','innerWidth'],
		}
		// window.inner on android is dynamic and also redudnant with document + small viewport units
		if (!isDesktop) {delete oList.inner}
		let iTarget, target
		try {iTarget = dom.tzpIframe.contentWindow} catch(e) {}
		try {target = iTarget.screen} catch(e) {} // initial iframe target
		aList.forEach(function(name) {
			if ('iframe' !== name) {target = screen; name = 'screen'} // initial target post iframe
			for (const k of Object.keys(oList)) {
				if ('iframe' !== name) {
					if ('outer' == k) {target = window; name = 'window'} // switch non-iframe target
				}
				let aItems = oList[k]
				for (let i=0; i < aItems.length; i++) {
					let p = aItems[i], x, isSkip = false
					let axis = p.includes('idth') ? 'width' : 'height'
					// differentiate iframe tests, e.g. we'll be adding more such as media_iframe
						// we don't do iframe inner: so outer = window, rest = screen
					let metricname = name
					if ('iframe' == name) {
						metricname = ('outer' == k ? 'window' : 'screen') +'_iframe'
					}
					try {
						if ('iframe' == name && 'inner' == k) {isSkip = true} // skip iframe inner
						if (!isSkip) {
							if ('iframe' == name && 'outer' == k) {target = iTarget.window} // switch iframe target
							x = target[p]
							if (runST) {x = undefined}
							/* cause one diff (width) per oList[k] - doesn't matter if it's an error or a mismatch
							if ('width' == axis) {if ('iframe' == name || 'inner' == k) {foo++}}
							//*/
							/* cause one diff (w+h) per oList[k]
							if ('iframe' == name || 'inner' == k) {x = x-30}
							//*/
							let typeCheck = typeFn(x)
							if ('number' !== typeCheck) {throw zErrType + typeCheck}
							// only matchmedia can be non Integer
							if (!Number.isInteger(x)) {throw zErrInvalid +'expected Integer: got '+ typeCheck}
						}
					} catch(e) {
						log_error(1, 'sizes_'+ k +'_'+ axis +'_'+ metricname, e)
						x = zErr
					}
					if (!isSkip) {oTmp[k][axis][metricname] = x}
				}
			}
		})

		// css
		let cssList = [['#S',':before'],['#S',':after'],['#D',':before'],['#D',':after']]
		cssList.forEach(function(array) {
			let cssID = array[0], pseudo = array[1]
			let axis = ':before' == pseudo ? 'width' : 'height'
			let metric = '#S' == cssID ? 'screen' : 'inner'
			let value = getElementProp(1, cssID, 'sizes_'+ metric +'_'+ axis +'_css', pseudo)
			if (value !== zErr && '?' !== value) {
				let cType = typeFn(value)
				if ('number' !== cType) {
					log_error(1, 'sizes_'+ metric +'_'+ axis +'_css', zErrType + cType)
					value = zErr
				} else if (!Number.isInteger(value)) {
					// only matchmedia can be non integer
					log_error(1, 'sizes_'+ metric +'_'+ axis +'_css', zErrInvalid +'expected Integer: got '+ cType)
					value = zErr
				}
			}
			if ('#S' == array[0]) {oTmp.screen[axis].css = value} else {oTmp.inner[axis].css = value}
		})

		// sort into new obj, build default display
		let oData = {}, oDisplay = {}, oSummary = {}
		for (const k of Object.keys(oTmp)) {
			oData[k] = {}
			oSummary[k] = {}
			for (const j of Object.keys(oTmp[k])) {
				oData[k][j] = {}
				oSummary[k][j] = undefined
				for (const m of Object.keys(oTmp[k][j]).sort()) {
					let value = oTmp[k][j][m]
					oData[k][j][m] = value
					if ('width' == j && 'css' !== m) {
						if ('svw' == m) {oDisplay[k +'_viewport'] = value +' x '+ oTmp[k]['height']['svh']
						} else {oDisplay[k +'_'+ m] = value +' x '+ oTmp[k]['height'][m]}
					}
					// any error to oSummary, but ignore out of range css
					if ('string' == typeof value) {
						if ('css' == m && '?' == value) {} else {oSummary[k][j] = zErr}
					}
				}
			}
		}

		// initial
		oDisplay['initial_inner'] = isInitial.width.inner +' x '+ isInitial.height.inner
		oDisplay['initial_outer'] = isInitial.width.outer +' x '+ isInitial.height.outer

		// notation
		let notation ='', initData = zNA, initHash =''
		let innerw = oData.inner.width.window, innerh = oData.inner.height.window
		let screenw = oData.screen.width.screen, screenh = oData.screen.height.screen

		// controls: we want integers so we know what to match to
		let controlw = innerw, controlh = innerh

		if (isDesktop) {
			addDisplay(1, 'size_newwin','','', return_nw(innerw, innerh)) // newwin
		} else {
			/* on android
			height
				- window.inner height can differ due to dynamic toolbar, so we use doc
				- documentElement height = clientHeight because we want the window, not the entire page length
				and is thus always our preferred integer to match to
			width
				- documentElement width = domrect and not an integer
				- but TZP uses a fixed width <meta name="viewport" content="width=800"> so width should be constant
				- but window.inner width is also not affected by dynamic toolbar
				- so use window in case a phone's native res exceeds or we drop (or lower) the fixed width
			*/
			controlh = oData.inner.height.document
			// controlw is undefined, we need to grab it
			try {
				controlw = window.innerWidth
				if ('number' !== typeFn(controlw)) {controlw = zErr} else if (!Number.isInteger(controlw)) {control = zErr}
			} catch(e) {
				controlw = zErr
			}
			// initial_sizes
			// ToDo: add notation
			initData = isInitial; initHash = mini(isInitial)
		}
		let isCompareValid = 'number' == typeFn(controlw) && 'number' == typeFn(controlh)

		// desktop: if in fullscreenElement mode, use the svh element to measure
			// we don't have a resize event in android
		if (isDesktop) {
			if (isElementFS) {
				addDisplay(1, 'fullscreenElement', oData.inner.width.svw +' x '+ oData.inner.height.svh)
			}
			try {dom.btnFS.style.display = (isElementFS ? 'block' : 'none')} catch(e) {}
		}

		// RFP/match
		let aRound = ['media','css','svh','svw','document','element','visualViewport']
		for (const k of Object.keys(oData)) {
			let isSame = true
			// for each axis
			for (const j of Object.keys(oData[k])) {
				let tmpSet = new Set
				for (const n of Object.keys(oData[k][j])) {
					let value = oData[k][j][n]
					let original = value
					//console.log(k, j, n, value)
					// ignore css out of range
					let isIgnore = '?' == value && 'css' == n
					if (zErr == value || zLIE == value) {
						isSame = false // errors and lies = fail
						isIgnore = true // don't add errors or lies to our set
						if (zErr == value) {oSummary[k][j] = zErr}
					}
					/* android window.inner
						a non-match doesn't matter for notation: we don't notate RFP inner on android yet
						it does cause a "mixed" in summary which with a green RFP is misleading, so ignore
						Note: once we add lies logic to our data, handled just above, we also won't be
						letting a possible genuine mismatch thru by not checking it for sameness
					*/
					if (!isDesktop && 'inner' == k && 'window' == n) {isIgnore = true}
					let control
					if (!isIgnore) {
						// *vw/h can be non-integer in inner
						// media can be non-integer | css can be off by 1 | both only screen + inner metrics
						// document (android) width uses domrect
						// viewport (desktop) ucan be non-integer
						// match them to our inner or screen if within 1
						if (aRound.includes(n)) {
							value = Math.floor(value) // to remove non-integers + ensure valid diffs are positive
							control = 'width' == j ? screenw : screenh // if these are invalid diff == NaN
							if ('inner' == k || 'viewport' == k) {control = 'width' == j ? controlw : controlh}
							// we floored so any valid diff must be 1 or 0 because we substract value from control
							if (1 == control - value) {value = control} // match control
						}
						//if ('viewport' == k) {console.log(k, j, n, '\norig', original, '\ncontrol', control, '\nfinal value for sameness', value)}
						tmpSet.add(value)
					}
				}
				let aSet = Array.from(tmpSet)

				// summary
				// if the array is empty, isSame should already be false
				// we already rounded + matched non-integers, there should only be one
				if (aSet.length !== 1) {
					if (undefined == oSummary[k][j]) {oSummary[k][j] = 'mixed'}
					isSame = false
				} else {
					if (undefined == oSummary[k][j]) {oSummary[k][j] = aSet[0]}
				}
				// notation
					// if all the same then does it match _based_ on inner
				if (isSame && isCompareValid) {
					// inner + viewport: does it match LBing: check once and pass both width + height
					if ('inner' == k) {
						if ('width' == j) {isSame = return_lb(controlw, controlh)}
					} else if ('viewport' == k) {
						// viewport RFP must match letterboxing AND inner
						if ('width' == j) {
							isSame = return_lb(oSummary.viewport.width, oSummary.viewport.height)
							if (isSame) {
								// it must also match inner
								if (oSummary.viewport.width !== controlw) {isSame = false}
								if (oSummary.viewport.height !== controlh) {isSame = false}
							}
						}
					} else {
						// we can refine these rules later per key/OS: currently does it == inner
						let match = 'width' == j ? controlw : controlh
						if (match !== aSet[0]) {isSame = false}
					}
				}
			}
			let notation = isSame ? rfp_green : rfp_red
			if ('inner' == k && !isDesktop) {notation = ''}
			addDisplay(1, 'sizes_'+ k, '','', notation)
		}
		//console.log('viewport', res[1])
		//console.log('data', oData)
		//console.log('sum', oSummary)
		//console.log('display', oDisplay)

		// display only: taskbar/dock + chrome
			// on android there is no dock and we set a minimum width which means chrome is non-sensical
			// and can be negative: e.g. outer 427 - inner 500, also display space is at a premium
		let scrW = oData.screen.width.screen,
			scrH = oData.screen.height.screen,
			outerW = oData.outer.width.window,
			outerH = oData.outer.height.window,
			availH = oData.available.height.screen,
			availW = oData.available.width.screen,
			dockH = scrH - availH,
			dockW = scrW - availW,
			chromeW = outerW - oData.inner.width.window,
			chromeH = outerH - oData.inner.height.window,
			aspect = Math.floor((scrW/scrH) * 100000)/100000

		// use same names as isDataURI
		oScreenInfo['screen_availHeight'] = availH
		oScreenInfo['screen_availWidth'] = availW
		oScreenInfo['window_outerHeight'] = outerH
		oScreenInfo['window_outerWidth'] = outerW
		oScreenInfo['screen_height'] = scrH
		oScreenInfo['screen_width'] = scrW

		if (isDesktop) {
			// ToDo: check each platform e.g. mac behavior FS Element vs F11
			// chrome
				// note: non-gecko does not resize non-inner (e.g. outer) when zooming, so chrome sizes can get ridiculous, display anyway
			notation = red_benign
			let isChromeZero = '00' == chromeW +''+chromeH
			if (isDisplayFS) {
				if (isChromeZero) {notation = green_benign}
			} else {
				if (!isChromeZero) {notation = green_benign}
			}
			sDetail[isScope].lookup['size_chrome'] = chromeW +' x '+ chromeH
			addDisplay(1, 'size_chrome', '[chrome: '+ chromeW +' x '+ chromeH +']','', notation)

			// docker
			notation = red_benign
			let isDocZero = (0 == dockW && 0 == dockH)
			if (isDisplayFS) {
				if (isDocZero) {notation = green_benign}
			} else {
				let isDockValid = !isDocZero
				if ('windows' == isOS) {
					// windows: regardless of auto-hide|position|size, since at least
					// FF153+ all users report a horizontal size (base FPP for all users)
					isDockValid = 0 == dockW && dockH > 0
				}
				if (isDockValid) {notation = green_benign}
			}
			let dockStr = ('windows' == isOS ? 'taskbar' : ('mac' == isOS ? 'menu bar/dock' : 'panel'))
			if (undefined == isOS) {dockStr = 'taskbar/dock/panel'}
			sDetail[isScope].lookup['size_dock'] = dockW +' x '+ dockH
			addDisplay(1, 'size_dock', '['+ dockStr +': '+ dockW +' x '+ dockH +']','', notation)

			// screen = outer
			notation = red_screen
			let aSizes = [scrW, scrH, outerW, outerH], canCompare = true
			aSizes.forEach(function(s){ // are they all numeric, else fail
				if ('number' !== typeFn(s)) {canCompare = false}
			})
			if (canCompare) {
				// this might get tricky with e.g. autohide taskbars + maximized
				let isMatch = scrW == outerW && scrH == outerH
				if (isDisplayFS) {
					// can be false depending on zoom and FPP
					// e.g. 70% 3669 x 2064 | 3657 x 2057
					//if (isMatch) {notation = green_benign}
					//for now lets ignore this check when in FS etc
					notation = ''
				} else {
					if (!isMatch) {notation = green_screen}
				}
			}
			addDisplay(1, 'size_screen','','', notation)
			sDetail[isScope].lookup['size_screen'] = 'screen: '+ scrW +' x '+ scrH +' | outer: '+ outerW +' x '+ outerH
		}

		// aspect ratio
			// AR is a finite list, where if not known would mean tampering (or a new AR)
			// https://en.wikipedia.org/wiki/List_of_common_display_resolutions
			// https://en.wikipedia.org/wiki/Display_aspect_ratio
				// we can easily cover 95%+ of desktop, the last 5% is a long tail. The data itself is redundant
			// notes: 2560 x 1440 | system scaling = 100 | FF's default zoom levels 20% - 500%
				// 3+ digits: all four methods vary at some zoom levels | 4 digits too much variance
				// 2 digits: stable but allows too much leeway: e.g -11 to +3 pixels for 2560
			// 3 digits: leeway -1 to +1 pixels for 2560 (floor: allowing 1.777 or 1.778)
			// so display 5 digits but check with 3 digits
		/* temp: checking zoom levels: using inner window
		let oAspect = {
			'ceil': Math.ceil((innerw/innerh) * 1000)/1000,
			'floor': Math.floor((innerw/innerh) * 1000)/1000,
			'round': Math.round((innerw/innerh) * 1000)/1000,
			'trunc': Math.trunc((innerw/innerh) * 1000)/1000,
			'x': window.devicePixelRatio,
		}
		console.log(oAspect)
		//*/
		notation = isDesktop ? red_benign : ''
		sDetail[isScope].lookup['screen_aspect_ratio'] = aspect
		if (isDesktop && 'NaN' !== aspect) {
			// always get highest over lowest to reduce checks
			let landscape = scrW < scrH ? scrH/scrW : scrW/scrH
			let ar = Math.floor(landscape * 1000)/1000
			// it doesn't matter if we miss something: it's just a health check
			let aGood = [
				//1.33, 1.331, 1.332, 1.333, 1.334, 1.335, 1.336, // 4/3 ignore
				1.5, // 3/2
				1.599, 1.6, // 16/10
				1.777, 1.778 // 16/9
			]
			if (aGood.includes(ar)) {notation = green_benign}
		}
		addDisplay(1, 'screen_aspect_ratio', aspect,'', notation)

		/* ToDo: update oData/oDisplay/oSummary with lies
			i.e detect them, change oData to zLIE, color them
			sData[SECT99] covers "Screen.width","Screen.height","Screen.availWidth","Screen.availHeight"
			and we have if css is valid and it's not "isSame" i.e it matches within 1
			about the only one we really can't tell is outer
		*/

		// health lookups
		if (gRun) {
			let strInner = oSummary.inner.width +' x '+ oSummary.inner.height
			let initInner = isInitial.width.inner +' x '+ isInitial.height.inner
			let initOuter = isInitial.width.outer +' x '+ isInitial.height.outer
			let initMatch = initInner == initOuter ? initInner : 'inner: '+ initInner +' | outer: '+ initOuter
			sDetail[isScope].lookup['size_newwin'] = strInner
			sDetail[isScope]['size_newwin_rawdetail'] = {'height': oSummary.inner.height, 'width': oSummary.inner.width}

			sDetail[isScope].lookup['sizes_initial'] = initMatch
			sDetail[isScope]['sizes_intitial_rawdetail'] = isInitial
		}
		// data
			// we only want to record a single result or summary
			// this makes it easier to control (e.g. zLIES or bucketed)
			// it also removes the noise of mismatches, lies, errors
		for (const k of Object.keys(oSummary)) {
			let str = oSummary[k].width +' x '+ oSummary[k].height
			let displaystr = str
			// we could cleanup isBraveSmart screen + availablescreen
				// but these are not randomized they are deterministic (because they are based on fitting outer)
				// note: screen returns mixed x mixed anyway - until they never get around to fixing it
			if ('outer' == k) {
				// cleanup: bucketize <10 outer
				// in blink only inner changes with zoom: and a default blink is within margins for width + height
					// e.g. 80% = -234 x -121 | 100% = 16 x 129 | 110% = 107 x 220 - so we're good with <10
				// in gecko all change with zoom: a default can be e.g. 16 x 93 || 110% = 7 x 77
				// so we will exclude gecko to keep things cleaner/easier
				if (isDesktop && !isGecko) {
					// we don't have to worry about RFP but brave randomizes including 0
					let minDiff = -1, diff
					// we already have chromeW, chromeH
						// if the summary item is not a string and our chrome measurement is a number
						// which it must be since no errs ... then do some math
					// fullscreen/FSElement will report 0's - we should exclude that unless isBraveSmart
					if (!isBraveSmart && window.matchMedia('(display-mode:fullscreen)').matches) {
						minDiff = 0
					}
					let w = oSummary[k].width
					if (!isNaN(w) && !isNaN(chromeW)) {
						diff = Math.abs(chromeW)
						if (diff > minDiff && diff < 10) {
							// don't debug; we're not ignoring it, we're bucketing it: see same as window position
							//log_debug(1, 'sizes_outer_width_ignored', w)
							w = '±9 ' + s99 +'('+ w +')'+ sc
							oSummary[k].width = '±9'
						}
					}
					let h = oSummary[k].height
					if (!isNaN(h) && !isNaN(chromeH)) {
						diff = Math.abs(chromeH)
						if (diff > minDiff && diff < 10) {
							//log_debug(1, 'sizes_outer_height_ignored', h)
							h = '±9 ' + s99 +'('+ h +')'+ sc
							oSummary[k].height = '±9'
						}
					}
					str = oSummary[k].width +' x '+ oSummary[k].height
					displaystr = w +' x '+ h
				}
			}
			// display
			sDetail[isScope].lookup['sizes_'+ k] = str
			oDisplay[k +'_summary'] = displaystr
			// data
			addData(1, 'sizes_'+ k, oSummary[k], mini(oSummary[k]))
		}
		addData(1, 'sizes_initial', initData, initHash)
		// display
		for (const k of Object.keys(oDisplay)) {addDisplay(1, k, oDisplay[k])}
		// health raw data
		for (const k of Object.keys(oData)) {sDetail[isScope]['sizes_'+ k +'_rawdetail'] = oData[k]}
		//log_alert(1,'measurements', oData)
		return resolve()
	})
})

const get_scr_mm = (datatype) => new Promise(resolve => {
	const unable = 'unable to find upper bound'
	const oList = {
		measure: [
			['sizes_screen', 'device-width', 'device-width', 'max-device-width', 'px', 512, 0.01],
			['sizes_screen', 'device-height', 'device-height', 'max-device-height', 'px', 512, 0.01],
			['sizes_inner', 'width', 'width', 'max-width', 'px', 512, 0.01],
			['sizes_inner', 'height', 'height', 'max-height', 'px', 512, 0.01],
		],
		pixels: [
			['pixels', '-moz-device-pixel-ratio', '-moz-device-pixel-ratio', 'max--moz-device-pixel-ratio', '', 4, 0.0000001],
			['pixels', '-webkit-device-pixel-ratio', '-webkit-device-pixel-ratio', '-webkit-max-device-pixel-ratio', '', 4, 0.01],
			['pixels', 'dpcm', 'resolution', 'max-resolution', 'dpcm', 1e-5, 0.0000001],
			['pixels', 'dpi', 'resolution', 'max-resolution', 'dpi', 1e-5, 0.0000001],
			['pixels', 'dppx', 'resolution', 'max-resolution', 'dppx', 1e-5, 0.0000001],
		]
	}
	const oPrefixes = {
		'device-width': 'sizes_screen_width',
		'device-height': 'sizes_screen_height',
		width: 'sizes_inner_width',
		height: 'sizes_inner_height',
		'-moz-device-pixel-ratio': 'pixels',
		'-webkit-device-pixel-ratio': 'pixels',
		dpcm: 'pixels',
		dpi: 'pixels',
		dppx: 'pixels',
	}

	let list = oList[datatype], count = 0, oData = {}
	const maxCount = oList[datatype].length
	function exit(id, value) {
		if (unable == value) {
			if (!isGecko && '-moz-device-pixel-ratio' == id) {
				value = zNA
			} else {
				let suffix = (id.includes('width') || id.includes('height')) ? 'media' : id
				let metric = oPrefixes[id] +'_'+ suffix
				log_error(1, metric, unable)
				value = zErr
			}
		}
		oData[id] = value
		count++
		if (maxCount == count) {return resolve(oData)}
	}
	function runTest(callback){
		list.forEach(function(k){
			let group = k[0], metric = k[1], lower = k[2], upper = k[3],
				suffix = k[4], epsilon = k[5], precision = k[6]
			Promise.all([
				callback(group, lower, upper, suffix, epsilon, precision),
			]).then(function(result){
				if (runST) {
					exit(metric, unable)
				} else {
					exit(metric, result[0])
				}
			}).catch(function(err){
				exit(metric, err)
			})
		})
	}
	function searchValue(tester, maxValue, precision){
		let minValue = 0
		let ceiling = Math.pow(2, 32)
		function stepUp(){
			if (maxValue > ceiling || runST){
				return Promise.reject(unable)
			}
			return tester(maxValue).then(function(testResult){
				if (testResult === searchValue.isEqual){
					return maxValue
				}
				else if (testResult === searchValue.isBigger){
					minValue = maxValue
					maxValue *= 2
					return stepUp()
				}
				else {
					return false
				}
			})
		}
		function binarySearch() {
			if (maxValue - minValue < precision) {
				return tester(minValue).then(function(testResult) {
					if (testResult.isEqual) {return minValue
					} else {
						return tester(maxValue).then(function(testResult) {
							if (testResult.isEqual) {return maxValue
							} else {
								return Promise.resolve(minValue) // +' to '+ maxValue // just return min
							}
						})
					}
				})
			} else {
				let pivot = (minValue + maxValue) / 2
				return tester(pivot).then(function(testResult) {
					if (testResult === searchValue.isEqual) {return pivot
					} else if (testResult === searchValue.isBigger) {
						minValue = pivot
						return binarySearch()
					} else {
						maxValue = pivot
						return binarySearch()
					}
				})
			}
		}
		return stepUp().then(function(stepUpResult) {
			if (stepUpResult){return stepUpResult
			} else {return binarySearch()}
		})
	}
	searchValue.isSmaller = -1
	searchValue.isEqual = 0
	searchValue.isBigger = 1

	runTest(function(group, prefix, maxPrefix, suffix, maxValue, precision) {
		return searchValue(function(valueToTest) {
			try {
				if (runSE) {foo++}
				if (window.matchMedia('('+ prefix +': '+ valueToTest + suffix+')').matches){
					return Promise.resolve(searchValue.isEqual)
				} else if (window.matchMedia('('+ maxPrefix +': '+ valueToTest + suffix+')').matches){
					return Promise.resolve(searchValue.isSmaller)
				} else {
					return Promise.resolve(searchValue.isBigger)
				}
			} catch(e) {
				let metric = oPrefixes[prefix] +'_media'
				if ('pixels' == group) {metric = group +'_'+ ('resolution' == prefix ? suffix : prefix)}
				log_error(1, metric, e, isScope)
				return Promise.reject(zErr)
			}
		}, maxValue, precision)
	})
})

const get_scr_orientation = (METRIC) => new Promise(resolve => {
	// NOTE: a screen.orientation.addEventListener('change'.. event
		// does not detect css changes, but a resize event does, which
		// is the only one we use, so treat css as truthy
	let oData = {'device': {}, 'window': {}}, oDisplay = {}
	// matchmedia: sorted names
	let oTests = {
		'device': {'-moz-device-orientation': '#cssOm', 'device-aspect-ratio': '#cssDAR'},
		'window': {'aspect-ratio': '#cssAR', 'orientation': '#cssO'}
	}
	let l = 'landscape', p = 'portrait', q = '(orientation: ', s = 'square', a = 'aspect-ratio'

	for (const type of Object.keys(oTests)) {
		for (const item of Object.keys(oTests[type])) {
			let value, isErr = false
			let cssitem = item +'_css', cssID = oTests[type][item]
			try {
				if ('-moz-device-orientation' == item) {
					if (window.matchMedia('(-moz-device-orientation:'+ l +')').matches) value = l
					if (window.matchMedia('(-moz-device-orientation:'+ p +')').matches) value = p
				} else if ('device-aspect-ratio' == item) {
					if (window.matchMedia('(device-'+ a +':1/1)').matches) value = s
					if (window.matchMedia('(min-device-'+ a +':10000/9999)').matches) value = l
					if (window.matchMedia('(max-device-'+ a +':9999/10000)').matches) value = p
					// https://github.com/brave/brave-browser/issues/51616
					// isBraveSmart has a bug where screen css/matchmedia return the spoofed outer sizes
						// we expect landscape on desktop because screen is meant to stepped as landscape
						// overwrite the result so FP hashes are consistent: e.g. I test with a inner at 1000x1000
						// and it can swing either landscape or portrait or square: whatever spoofed outer decides
						// or a user could have a tall narrow portrait browser window
					if (isDesktop && isBraveSmart) {
						if (l !== value) {
							// orientation_device-aspect-ratio
							log_debug(1, METRIC +'_'+ item +'_ignored', value +' (bug 51616) ignored, using landscape')
							value = l
						}
					}
				} else if ('aspect-ratio' == item) {
					if (window.matchMedia('('+ a +':1/1)').matches) value = s
					if (window.matchMedia('(min-'+ a +':10000/9999)').matches) value = l
					if (window.matchMedia('(max-'+ a +':9999/10000)').matches) value = p
				} else {
					if (window.matchMedia(q + p +')').matches) value = p
					if (window.matchMedia(q + l +')').matches) value = l
				}
				if (runST) {value = undefined} else if (runSL) {value += '_fake'}
				// can only be undefined (default) or a string (which we set)
				if (!isGecko && '-moz-device-orientation' == item) {
					if (undefined !== value) {throw zErrType + typeFn(value)} // undefined in nonGecko
					value += ''
				} else {
					if (undefined == value) {throw zErrType +'undefined'} // we expect values (in gecko)
				}
			} catch(e) {
				log_error(1, METRIC +'_'+ type +'_'+ item, e)
				value = zErr
				isErr = true
			}
			// css
			// check matchmedia matches css
			let cssvalue = getElementProp(1, cssID, METRIC +'_'+ cssitem)
			let isErrCss = zErr == cssvalue
			// https://github.com/brave/brave-browser/issues/51616
			if (!isErrCss && '#cssDAR' == cssID) {
				if (isDesktop && isBraveSmart) {
					if (l !== cssvalue) {
						// orientation_device-aspect-ratio_css
						log_debug(1, METRIC +'_'+ cssitem +'_ignored', cssvalue +' (bug 51616) ignored, using landscape')
						cssvalue = l
					}
				}
			}
			let isLies = (!isErr && !isErrCss && value !== cssvalue)
			oDisplay[METRIC +'_'+ item] = {'value': value +'', 'lies': isLies}
			if (isSmart && isLies) {
				log_known(1, METRIC +'_'+ type +'_'+ item, value)
				value = zLIE
			}
			oData[type][item] = value
			oData[type][cssitem] = cssvalue
		}
	}

	// device: try and get a valid css value
	let check = oData.device['-moz-device-orientation_css']
	if (zErr == check) {check = oData.device['device-aspect-ratio_css']}
	if ('square' == check) {check = 'portrait'}

	// screen
	// 1325110: mozOrientation slated for deprecation
	let items = ['mozOrientation', 'orientation.angle', 'orientation.type']
	let targets = ['screen','iframe'], iscreen
	try {iscreen = dom.tzpIframe.contentWindow.screen} catch(e) {}
	targets.forEach(function(k) {
		let strIframe = 'iframe' == k ? '_iframe' : ''
		let target = 'screen' == k ? screen : iscreen
		items.forEach(function(item) {
			let value, expectedType = 'string', isAngle = 'orientation.angle' == item, isLies = false
			try {
				if ('mozOrientation' == item) {
					value = target.mozOrientation
					// gecko: undefined throws an error, 'undefined' returns the string (or a lie if isSmart)
					if (!isGecko) {expectedType = 'undefined'}
				} else if (isAngle) {
					value = target.orientation.angle; expectedType = 'number'
				} else {value = target.orientation.type
				}
				if (runST) {value = isAngle ? value +'' : true
				} else if (runSI && isAngle) {value = 45
				} else if (runSL) {value = isAngle ? 90 : 'portrait-primary'
				}
				let typeCheck = typeFn(value)
				if (expectedType !== typeCheck) {throw zErrType + typeCheck}
				if (isAngle) {
					let aGood = [0, 90, 180, 270]
					if (!aGood.includes(Math.abs(value))) {
						throw zErrInvalid +'expected 0, 90, 180 or 270: got '+ value
					}
				}
				// lies
				if (isSmart && zErr !== check) {
					// check mozOrientation + .type matches css
					// note: we can't check the angle, it could be anything - see Piero tablet tests
					if ('string' == expectedType && value.split('-')[0] !== check) {
						log_known(1, METRIC +'_device_'+ item + strIframe, value)
						isLies = true
					}
				}
			} catch(e) {
				log_error(1, METRIC +'_device_'+ item + strIframe, e)
				value = zErr
			}
			if ('mozOrientation' == item && undefined == value) {value += ''} // only nonGecko mozOrientation can be undefined, we already threw
			oDisplay[METRIC +'_'+ item + strIframe] = {'value': value, 'lies': isLies}
			oData['device'][item + strIframe] = isLies ? zLIE : value
			if ('screen' == k) {oScreenInfo['device_'+ item.replace('.','_')] = value}
		})
	})
	// sort device object
	let tmpObj = {}
	for (const k of Object.keys(oData.device).sort()) {tmpObj[k] = oData.device[k]}
	oData.device = tmpObj
	// https://searchfox.org/mozilla-central/source/testing/web-platform/tests/screen-orientation/orientation-reading.html
	// see expectedAnglesLandscape + expectedAnglesPortrait

	// display, data
	for (const k of Object.keys(oDisplay)) {addDisplay(1, k, oDisplay[k]['value'],'','', oDisplay[k]['lies'])}
	for (const k of Object.keys(oData)) {
		// objects are already sorted
		let data = oData[k]
		let hash = mini(data)
		addData(1, METRIC +'_'+ k, oData[k], hash)
		if ('device' == k) {
			// create a summary
			// type: note: we already type checked mozOrientation on all engines and threw
			let aTemp = [data['orientation.type'], data['orientation.type_iframe']]
			if (isGecko) {aTemp.push(data.mozOrientation, data.mozOrientation_iframe)
			} else {
				if ('undefined' !== data.mozOrientation) {aTemp.push(data.mozOrientation)}
				if ('undefined' !== data.mozOrientation_iframe) {aTemp.push(data.mozOrientation_iframe)}
			}
			aTemp = dedupeArray(aTemp)
			let summary = aTemp.length > 1 ? 'mixed': aTemp[0]
			// angle
			aTemp = [data['orientation.angle'], data['orientation.angle_iframe']]
			aTemp = dedupeArray(aTemp)
			summary += ' | ' + (aTemp.length > 1 ? 'mixed': aTemp[0])
			// orientation
				// note: aspect ratio can be square since we return that from css rather than portrait
			aTemp = [data['-moz-device-orientation'], data['-moz-device-orientation_css']]
			aTemp = dedupeArray(aTemp)
			let strOrientation = (aTemp.length > 1 ? 'mixed': aTemp[0])
			if (!isGecko && 'undefined' == strOrientation) {strOrientation = ''}
			// aspect-ratio
			if ('mixed' !== strOrientation) {
				aTemp = [data['device-aspect-ratio'], data['device-aspect-ratio_css']]
				aTemp = dedupeArray(aTemp)
				let strAspect = (aTemp.length > 1 ? 'mixed': aTemp[0])
				if (strOrientation !== strAspect) {strOrientation += (strOrientation.length ? ' + ': '') + strAspect}
			}
			summary += ' | ' + strOrientation
			addDisplay(1, METRIC +'_'+ k +'_summary', summary)
			sDetail[isScope].lookup[METRIC +'_'+ k] = summary

			// notation: use our summary
				// FF132+: 1607032 + 1918202 | FF133+: 1922204 | backported to BB
				// RFP is always primary | on android the angle of 0 vs 90 is reversed
				// type | angle | orientation (css) + aspect ratio (css)
			let oGood = {
				'true': [ // desktop
					'landscape-primary | 0 | landscape',
					'portrait-primary | 90 | portrait',
					'portrait-primary | 90 | portrait + square'
				],
				'false': [ // android
					'landscape-primary | 90 | landscape',
					'portrait-primary | 0 | portrait',
					'portrait-primary | 0 | portrait + square',
				]
			}
			let notation = oGood[isDesktop].includes(summary) ? rfp_green : rfp_red
			addDisplay(1, METRIC +'_'+ k,'','', notation)
		}
	}
	return resolve()
})

const get_scr_pixels = (METRIC, isResize) => new Promise(resolve => {

	function get_dpr() {
		// DPR window
		let value, display, item = 'devicePixelRatio'
		let targets = ['window','iframe']
		targets.forEach(function(k) {
			value = undefined
			let strIframe = 'iframe' == k ? '_iframe' : ''
			try {
				let target = 'window' == k ? window : dom.tzpIframe.contentWindow.window
				value = target.devicePixelRatio
				if (runSE) {foo++} else if (runST) {value = NaN} // this will also trigger dpi_div as varDPI is not set
				let typeCheck = typeFn(value)
				if ('number' !== typeCheck) {throw zErrType + typeCheck}
				display = value
				varDPR = value
			} catch(e) {
				log_error(1, METRIC +'_'+ item + strIframe, e)
				value = zErr; display = zErr
			}
			// FF127: 1554751
			let notation = 2 == value ? rfp_green : rfp_red
			addDisplay(1, METRIC +'_'+ item + strIframe, display, '', notation)
			oData[item + strIframe] = value
		})

		// DPR border: 477157: don't notate this for health
		value = undefined, display = undefined, item = 'devicePixelRatio_border'
		try {
			value = getComputedStyle(dom.tzpDPR).borderTopWidth // e.g. '1px'
			if (runSE) {foo++} else if (runST) {value = undefined} else if (runSI) {value = '123'}
			let originalvalue = value
			let typeCheck = typeFn(value)
			if ('string' !== typeCheck) {throw zErrType + typeCheck}
			if ('px' !== value.slice(-2)) {throw zErrInvalid +'got '+ originalvalue} // missing px
			value = value.slice(0, -2)
			if (value.length > 0) {value = value * 1}
			if ('number' !== typeFn(value)) {throw zErrInvalid +'got '+ originalvalue} // missing number
			if (value > 0) {
				value = 1/value
				display = value
				varDPR = value
			} else {
				throw zErrInvalid +'got '+ (1/value) // negative/Infinity
			}
		} catch(e) {
			display = log_error(1, METRIC +'_'+ item, e); value = zErr
		}
		addDisplay(1, item, display)
		oData[item] = value
		return
	}

	// DPI CSS
	function get_dpi_css(item) {
		let value = getElementProp(1, '#P', METRIC +'_'+ item, ':before')
		let typeCheck = typeFn(value)
		// ignore errors (already caught) and of out of range (entirely possible?)
		if ('?' !== value && zErr !== value) {
			if ('number' !== typeCheck) {
				log_error(1, METRIC +'_'+ item, zErrType + typeCheck), value = zErr
			}
		}
		// why did I allow a ? for css
			// was: 192 == value || '?' == value ? rfp_green : rfp_red
		addDisplay(1, METRIC +'_'+ item,'','', (192 == value ? rfp_green : rfp_red)) // css notate
		oData[item] = value
	}

	// DPI DIV
	function get_dpi_div(item) {
		/* this FP value is redundant: it's essentially 96 * our DPR PoC (IIUIC)
		IIUIC: monitors always have a native resolution of 96 dpi
			- our div element should always have a height of 96
			- regardless of zoom + system scaling + layout.css.devPixelsPerPx (which combined == devicePixelRatio)
			- but IDK about e.g. QLED/Quantum "dots" and other emerging standards
		// tested with zooming levels: it's always 96 (domrect, offset, client)
			- system scaling 100% | 125%
			- layout.css.devPixelsPerPx 1.1 (equivalent to 110% zoom)
			- system scaling 125% + layout.css.devPixelsPerPx 1.1 combined
		*/
		let display, value
		try {
			let target = dom.tzpDPI
			// domrect will not give us any greater precision AFAICT, but why not
			let targetValue = 0 == isDomRect ? target.getBoundingClientRect().height : target.offsetHeight
			// the final "dpi" value comes from multiplying by DPR (our poc leak one)
			value = targetValue * varDPR
			let typeCheck = typeFn(value)
			if ('number' !== typeCheck) {throw zErrType + typeCheck}
			display = value
		} catch(e) {
			display = log_error(1, METRIC +'_'+ item, e); value = zErr
		}
		addDisplay(1, item, display)
		oData[item] = value
	}

	function get_imgset(item) {
		let display, value
		try {
			let target = 'image-set' == item ? dom.tzpImgSet : dom.tzpImgSetWebkit
			value = target.getBoundingClientRect().height / target.getBoundingClientRect().width
			if (runSE) {foo++} else if (runST) {value = ''}
			let typeCheck = typeFn(value)
			if ('number' !== typeCheck) {throw zErrType + typeCheck}
			display = value
		} catch(e) {
			log_error(1, METRIC +'_'+ item, e)
			value = zErr; display = zErr
		}
		addDisplay(1, METRIC +'_'+ item, display,'', (value == oMatch[item] ? rfp_green : rfp_red))
		oData[item] = value
	}

	function get_srcset(item) {
		let display, value
		try {
			let str = dom.tzpSrcSet.currentSrc
			value = (str.slice(str.length - 6, -4)) * 1
			if (runSE) {foo++} else if (runST) {value = '123'}
			let typeCheck = typeFn(value)
			if ('number' !== typeCheck) {throw zErrType + typeCheck}
			value = value/10
			display = value
		} catch(e) {
			display = log_error(1, METRIC +'_'+ item, e); value = zErr
		}
		addDisplay(1, METRIC +'_'+ item, display,'', (value == oMatch[item] ? rfp_green : rfp_red))
		oData[item] = value
		return
	}

	// visualViewport scale
	function get_vv_scale(item) {
		let value, display
		let targets = ['window','iframe']
		targets.forEach(function(k) {
			value = undefined
			let strIframe = 'iframe' == k ? '_iframe' : ''
			try {
				let target = 'window' == k ? window : dom.tzpIframe.contentWindow.window
				value = target.visualViewport.scale
				if (runSE) {foo++} else if (runST) {value = undefined}
				let typeCheck = typeFn(value)
				display = value
				if ('number' !== typeof value) {throw zErrType + typeCheck}
			} catch(e) {
				display = log_error(1, METRIC +'_'+ item + strIframe, e)
				value = zErr; display = zErr
			}
			addDisplay(1, item + strIframe, display)
			oData[item + strIframe] = value
		})
		return
	}

	// run
	let varDPR, oData = {}
	let oMatch = {
		'-moz-device-pixel-ratio': 2,
		'-webkit-device-pixel-ratio': 2,
		'-webkit-image-set': 2,
		'dpcm': 75.59054999999998,
		'dpi': 192.00000000000006,
		'dppx': 2,
		'srcset': 2,
		'image-set': 2,
	}

	Promise.all([
		get_scr_mm('pixels')
	]).then(function(results){
		// expected 100% zoom values
		for (const k of Object.keys(results[0])) {
			let value = results[0][k]
			oData[k] = value
			addDisplay(1, METRIC +'_'+ k, value,'', (value == oMatch[k] ? rfp_green : rfp_red))
		}
		get_dpr() // sets varDPR used in dpi_div
		get_dpi_css('dpi_css')
		get_dpi_div('dpi_div')
		if (isDesktop) {
			// android: useless, not stable as it is affected by zoom
			get_vv_scale('visualViewport_scale')
		}

		// a timeout may help reflow/repaint/something so the src is set/loaded | servo is lightning fast ;)
		// non-gecko (or at least blink) needs a hand with fake images in srcset when zooming in and out
			// update: note: using real/cached images in blink causes blink to report the wrong values
			// users who zoom tooo fast between resize events can trigger a false '0' result
			// the good news is this is only a resize screen section and does not happen on a full fingerpint
		let delay = (!isGecko && isResize) ? 3 : 0
		setTimeout(function() {
			get_imgset('image-set')
			get_imgset('-webkit-image-set')
			// note: *image-set : https://searchfox.org/firefox-main/rev/c001029846a51b9e15898d0900ef0c7cafb55b26/servo/components/style/values/computed/image.rs#101-123
			// > For now, select the lowest resolution greater than display density, otherwise the greatest resolution available
			get_srcset('srcset')
			//console.log(oData.srcset, oData['image-set'], oData['-webkit-image-set'], window.devicePixelRatio)
			let newobj = {}
			for (const k of Object.keys(oData).sort()) {newobj[k] = oData[k]}
			addData(1, METRIC, newobj, mini(newobj))
			// pixel matches
			if (isSmart) {
				get_scr_pixels_match('pixels_match', oData, isResize)
			}
			return resolve()
		}, delay)
	})
})

function get_scr_pixels_match(METRIC, oData, isResize) {
	if (!isSmart) {return}

	// media pixels vs window devicePixelRatio
	let isPixelMatch = true, oPixels = {}, oSummary = {'false': [], 'true': []}, controlPx, testPx
	// remove items we don't compare
	let aIgnore = ['devicePixelRatio_border','dpi_div','visualViewport_scale','visualViewport_scale_iframe']
	aIgnore.forEach(function(item){delete oData[item]})
	// if not a resize event, add dataURI
		// we only recalculate isDataURL on global or section runs due to perf
	if (!isResize && isDataURI !== false) {
		oData['devicePixelRatio_dataURI'] = isDataURI.devicePixelRatio
	}

	try {
		// typecheck
		for (const k of Object.keys(oData).sort()) {
			let typeCheck = typeFn(oData[k])
			if ('number' !== typeCheck) {
				// ignore out-of-range css
				if ('dpi_css' == k && '?' == oData[k]) {} else {throw zErrInvalid + k +' expected number: got '+ typeCheck}
			}
		}
		let dprValue = oData.devicePixelRatio
		let oControls = {
			'dpcm': dprValue * 96 / 2.54,
			'dpi': dprValue * 96,
			'dpi_css': dprValue * 96,
		}
		let oLists = {
			'-moz-device-pixel-ratio': ['-moz-device-pixel-ratio','max--moz-device-pixel-ratio','min--moz-device-pixel-ratio'],
			'-webkit-device-pixel-ratio': ['-webkit-device-pixel-ratio','-webkit-max-device-pixel-ratio','-webkit-min-device-pixel-ratio'],
			'dppx': ['max-resolution','min-resolution','resolution'],
		}

		for (const k of Object.keys(oData).sort()) {
			oPixels[k] = {}
			let isBound
			if ('devicePixelRatio' !== k) { // dpr _is_ the control
				controlPx = oControls[k] || dprValue
				oPixels[k].control = controlPx
			}
			if ('devicePixelRatio_iframe' == k || 'devicePixelRatio_dataURI' == k) {
				testPx = oData[k] == controlPx
				oPixels[k]['match'] = testPx
				if (false === testPx) {isPixelMatch = false}
				oSummary[testPx].push(k)
			} else if ('srcset' == k) {
				let diff = Math.abs(oData[k] - controlPx)
				let testPx = false
				if (0 == diff) {
					testPx = true // exact match
				} else if (controlPx < 0.3) {testPx = 0.3 == oData[k]; isBound = 'lower' // lower bound
				} else if (controlPx > 4) {testPx = 4 == oData[k]; isBound = 'upper' // upper bound
				} else {
					//(Math.ceil(controlPx * 10))/10} // round up to the next 0.1
					// ^ not reliable e.g. at 120% control is 1.2 but srcset is 1.4: diff is 0.10000000000000009
					// we'll use diff instead
					if (diff > 0 && diff < 0.11) {testPx = true}
				}
				oPixels[k].diff = diff
				oPixels[k].match = testPx
				if (false === testPx) {isPixelMatch = false}
			} else if (k.includes('image-set')) {
				let diff = Math.abs(oData[k] - controlPx)
				let testPx = false
				if (0 == diff) {
					testPx = true // exact match
				} else if (controlPx < 0.3) {testPx = oData[k] <= 0.31; isBound = 'lower' // lower bound
				} else if (controlPx > 4) {testPx = oData[k] >= 4; isBound = 'upper' // upper bound
				} else {testPx = diff < 0.11}
				oPixels[k].diff = diff
				oPixels[k].match = testPx
				if (false === testPx) {isPixelMatch = false}
				//console.log(testPx, diff, oData[k], controlPx)
			} else if ('dpcm' == k || 'dpi' == k) {
				let diff = Math.abs(oData[k] - controlPx)
				oPixels[k].diff = diff
				let testPx = diff < 0.0001
				oPixels[k].match = testPx
				if (false === testPx) {isPixelMatch = false}
				oSummary[testPx].push(k)
			} else if ('dpi_css' == k) {
				// ignore out-of-range dpi_css
				if ('?' !== oData[k]) {
					testPx = oData[k] == Math.floor(controlPx) // css is min-resolution
					oPixels[k]['match'] = testPx
					if (false === testPx) {isPixelMatch = false}
					oSummary[testPx].push(k)
				}
			} else if (undefined !== oLists[k]) {
				// ToDo: is max actually needed, so we need min?
				let unit = 'dppx' == k ? 'dppx' : ''
				oLists[k].forEach(function(item){
					testPx = window.matchMedia('('+ item +':'+ controlPx + unit +')').matches
					oPixels[k]['match '+item] = testPx
					if (false === testPx) {isPixelMatch = false}
					oSummary[testPx].push(k +'_'+ item)
				})
			}
			if (undefined !== isBound) {oPixels[k].value = [oData[k], isBound +' bound']} else {oPixels[k].value = oData[k]}
		}
		// make the notification clickable
		sDetail[isScope][METRIC] = oPixels
		let btncolor = isPixelMatch ? 'good' : 'bad'
		let btnsymbol = isPixelMatch ? tick : cross
		addDisplay(1, METRIC,'','', addButton(btncolor, METRIC, "<span class='health'>"+ btnsymbol +"</span> pixels"))
	} catch(e) {
		sDetail[isScope][METRIC] = e+''
		addDisplay(1, METRIC,'','', sbx+' pixels]'+sc)
	}
}

const get_scr_position_screen = (METRIC) => new Promise(resolve => {
	// left/top = 0 depends on secondary monitor | availLeft/availTop = 0 depends on dock/taskbar
	let tmpObj = {}, aList = ['availLeft','availTop','left','top']
	// nonGecko: number vs undefined: i.e a string of "undefined" will be an error
	let aNonGecko = ['left','top']
	let targets = ['screen','iframe'], iscreen, display = []
	try {iscreen = dom.tzpIframe.contentWindow.screen} catch(e) {}
	targets.forEach(function(k) {
		let strIframe = 'iframe' == k ? '_iframe' : ''
		let target = 'screen' == k ? screen : iscreen, x
		aList.forEach(function(item){
			try {
				x = target[item]
				if (runST) {x = 'undefined'}
				let typeCheck = typeFn(x), expectedType = 'number'
				if (!isGecko && aNonGecko.includes(item)) {expectedType = 'undefined'}
				if (expectedType !== typeCheck) {throw zErrType + typeCheck}
				if (undefined == x) {x += ''}
			} catch(e) {
				log_error(1, METRIC +'_'+ item + strIframe, e); x = zErr
			}
			tmpObj[item + strIframe] = x
			if ('screen' == k) {oScreenInfo[k +'_'+ item] = x}
		})
	})
	// sort object
	let oData = {}, isMixed = false, btn =''
	for (const k of Object.keys(tmpObj).sort()) {oData[k] = tmpObj[k]}
	//console.log(oData, mini(oData))
	let hash = mini(oData)
	let notation = '4963ac89' == hash ? rfp_green : rfp_red
	addData(1, METRIC, oData, hash)
	aList.forEach(function(item){
		let isMatch = oData[item] == oData[item +'_iframe']
		if (!isMatch) {isMixed = true}
		display.push(isMatch ? oData[item] : 'mixed')
	})
	if (isMixed) {btn = addButton(1, METRIC)}
	sDetail[isScope].lookup[METRIC] = display.join(', ')
	addDisplay(1, METRIC, display.join(', '), btn, notation)
	return resolve()
})

const get_scr_position_window = (METRIC) => new Promise(resolve => {
	// FS = all 0 except sometimes mozInnerScreenY | maximized can include negatives for screenX/Y
	let oData = {}, aList = ['mozInnerScreenX','mozInnerScreenY','screenX','screenY']
	// nonGecko: number vs undefined: i.e a string of "undefined" will be an error
	let aNonGecko = ['mozInnerScreenX','mozInnerScreenY']
	let display = [], x
	aList.forEach(function(k){
		let typeCheck
		try {
			x = window[k]
			if (runST) {x = 'undefined'}
			typeCheck = typeFn(x)
			let expectedType = 'number'
			if (!isGecko && aNonGecko.includes(k)) {expectedType = 'undefined'}
			if (expectedType !== typeCheck) {throw zErrType + typeCheck}
			if (undefined == x) {x += ''}
		} catch(e) {
			log_error(1, METRIC +'_'+ k, e); x = zErr
		}

		// negate brave randomizing | AFAICT it's always under 10: e.g. 3,0 2,6 6,5 5,6 4,3
			// brave does this even when in fullscreen (F11) or fullscreenElement
		// ignore android
		let value = x
		oScreenInfo['window_'+ k] = x // do before we bucketize
		if (isDesktop && 'number' == typeCheck) {
			// record new value, display both if different
			// ToDo: perhaps bucketize it a lot more
			let diff = Math.abs(x)
			// brave randomizes using 0, but we want a stable result so e.g. 3,0 == 2,6
				// RFP we require exactly 0
			// the less reliance on isBrave the better | just bucketize all blink
			let minDiff = isBlink ? -1 : 0
			if (diff > minDiff && diff < 10) {
				value = '±9'; x = value + s99 +'('+ x +')'+ sc
			}
		}
		oData[k] = value; display.push(x)
	})
	let hash = mini(oData)
	let notation = '66a7ee25' == hash ? rfp_green : rfp_red
	addDisplay(1, METRIC, display.join(', '), '', notation)
	addData(1, METRIC, oData, hash)
	return resolve()
})

const get_scr_viewport = (METRIC) => new Promise(resolve => {
	// get viewport units
	isViewportUnits = get_scr_viewport_units()
	let oData = {height: {}, width: {}}
	const id= 'vp-element', aMETRIC = 'sizes_inner'

	function get_viewport(type) {
		let w, h, method, target
		let metric = isDesktop ? METRIC : aMETRIC

		try {
			if ('element' == type) {
				target = document.createElement('div')
				target.setAttribute('id', id)
				target.style.cssText = 'position:fixed;top:0;left:0;bottom:0;right:0;'
				document.documentElement.insertBefore(target,document.documentElement.firstChild)
				if (-1 == isDomRect) {
					w = target.offsetWidth
					h = target.offsetHeight
				} else {
					method = measureFn(target, METRIC +'_'+ type)
					if (undefined !== method.error) {throw method.errorstring}
					w = method.width
					h = method.height
				}
			} else if ('document' == type) {
				// using document.documentElement + domrect = the full web content dimensions: we can
				// use domrect width as we know that is fixed | height we use clientHeight as this reports inner
				target = document.documentElement
				h = target.clientHeight
				if (-1 == isDomRect) {
					w = target.clientWidth
				} else {
					method = measureFn(target, METRIC +'_'+ type)
					if (undefined !== method.error) {throw method.errorstring}
					w = method.width
				}
			} else {
				w = window.visualViewport.width 
				h = window.visualViewport.height
			}

			if (runST) {w = NaN, h = undefined}
			let wType = typeFn(w), hType = typeFn(h)
			if ('number' !== wType) {
				log_error(1, metric +'_width_'+ type, zErrType + wType)
				w = zErr
			}
			if ('number' !== hType) {
				log_error(1, metric +'_height_'+ type, zErrType + hType)
				h = zErr
			}
		} catch(e) {
			h = zErr; w = zErr
			if (isDesktop) {
				log_error(1, metric +'_'+ type, e)
			} else {
				log_error(1, metric +'_width_'+ type, e)
				log_error(1, metric +'_height_'+ type, e)
			}
		}
		oData.height[type] = h //+ 100
		oData.width[type] = w //+ 200

		// android only calls document and uses it in inner section
		// we can just store this in isViewportUnits
		if (!isDesktop) {
			isViewportUnits.height['document'] = h
			isViewportUnits.width['document'] = w
		}
	}

	// ToDo: we could also use size observer / IntersectionObserverEntry
	// all
	get_viewport('document')
	// android: there is no viewport section: document becomes part of inner section.
		// element + visualViewport are redundant with a TZP clean load (new tab etc) and
		// can be or are unstable with dynamic urlbar/toolbar and pinch to zoom/reruns combos etc
	if (isDesktop) {
		get_viewport('element')
		get_viewport('visualViewport')
		removeElementFn(id)
	}
	// resolve
	return resolve(oData) // return the data for use in the parent function
})

function get_scr_viewport_segments(METRIC) {
	//https://developer.mozilla.org/en-US/docs/Web/API/Viewport_segments_API/Using

	let data = {}, display = {}, aList = ['horizontal','vertical']
	aList.forEach(function(k) {
		// media
		let value = zNA, m = k +'_media'
		try {
			for (let i = 1; i < 6; i++) { // css only goes to 5
				if (window.matchMedia('('+ k +'-viewport-segments:'+ i +')').matches) {value = i; break}
			}
			if (runSE) {foo++} else if (runSL) {value = 6}
		} catch(e) {
			value = zErr; log_error(1, METRIC +'_'+ m, e)
		}
		display[k] = value

		m = k +'_css'
		let pseudo = 'horizontal' == k ? ':before' : ':after'
		let cssvalue = getElementProp(7, '#cssVS', METRIC +'_'+ m, pseudo)
		/* we don't need lies, we can just report mixed
		if (isSmart) {
			if (cssvalue !== zErr && value !== zErr) {
				if (value !== cssvalue) {
					display[k] = log_known(1, METRIC +'_'+ k +'_media', value) // record and color up lies
					value = zLIE
				}
			}
		}
		*/
		data[k +'_media'] = value
		data[k +'_css'] = cssvalue
	})
	// display media
	addDisplay(1, METRIC +'_media', display.horizontal +' x '+ display.vertical)

	let hash = mini(data)
	// simplify unsupported
	if ('0632aa25' == hash || '95830dcd' == hash) {
		// 95830dcd = servo where cssvalues are returned as 0
		addDisplay(1, METRIC +'_js', zNA +' x '+ zNA)
		addBoth(1, METRIC, zNA)
		return zNA
	}

	// ToDo?: css = e.g. env(viewport-segment-width 0 0)
	let width = 0, height = 0, typeCheck, countX = 0, countY = 0
	let metric = isDesktop ? 'sizes_viewport_segments' : METRIC
	let oSegment = {}
	try {
		if (runSE) {foo++}
		let segments = window.viewport.segments
		for (const k of Object.keys(segments)) {
			let w = segments[k].width, h = segments[k].height, x = segments[k].x, y = segments[k].y
			if (runST) {w = undefined; h = '1'}
			// width
			typeCheck = typeFn(w)
			if ('number' !== typeCheck) {
				if (zErr !== width) {log_error(1, metric +'_width', zErrType + typeCheck)}
				width = zErr; w = zErr
			}
			// height
			typeCheck = typeFn(h)
			if ('number' !== typeCheck) {
				if (zErr !== height) {log_error(1, metric +'_height', zErrType + typeCheck)}
				height = zErr; h = zErr
			}
			// x
			typeCheck = typeFn(x)
			if ('number' !== typeCheck) {
				if (zErr !== countX) {log_error(1, metric +'_x', zErrType + typeCheck)}
				countX = zErr; x = zErr
			}
			// y
			typeCheck = typeFn(y)
			if ('number' !== typeCheck) {
				if (zErr !== countY) {log_error(1, metric +'_y', zErrType + typeCheck)}
				countY = zErr; y = zErr
			}
			// total measurement
			if (zErr !== width) {width += w}
			if (zErr !== height) {height += h}
			if (zErr !== countX && 0 == x) {countX++}
			if (zErr !== countY && 0 == y) {countY++}
			oSegment[k] = {'height': h, 'width': w ,'x': x, 'y': y}
		}
	} catch(e) {
		// desktop the error is for viewport_segments (sizes)
		log_error(1, metric + (isDesktop ? '' : '_sizes'), e)
		width = zErr, height = zErr
	}
	// js
	data['horizontal'] = countY
	data['vertical'] = countX
	addDisplay(1, METRIC +'_js', countY +' x '+ countX)
	// segment data + totals
	data['segments'] = oSegment
	data['total'] = {'height': height, 'width': width}

	// rawdata: for now just add it for lookup
		// in future it becomes part of the android fp metric
	let newobj = {}
	for (const k of Object.keys(data).sort()) {newobj[k] = data[k]}
	sDetail[isScope][METRIC +'_data'] = newobj
	addDisplay(1, METRIC +'_data', addButton(1, METRIC +'_data', 'data'))

	// IDThink we have foldable laptops, so desktop must always be
	// 1x1 if supported and non 1x1's must be mobile
	if (isDesktop && '833d31a5' == hash) {
		// simplify
			// on desktop we add the measurement under sizes_viewport as a check
		addBoth(1, METRIC, '1 x 1')
	} else {
		// this should always be mobile AFAICT
		// ToDo: calculate summary and include data
		addBoth(1, METRIC, 'TBA')
	}
	return [width, height]

}

function get_scr_viewport_units() {
	// https://developer.mozilla.org/en-US/docs/Web/CSS/length
	// large, dynamic, small unit support: FF101, Safari 15.4, blink 108

	// desktop + android use small in inner section
	// android uses large as a standalone
	let aList = isDesktop ? ['S'] : ['L','S']
	let data = {'height': {}, 'width': {}}

	aList.forEach(function(k) {
		let METRIC = 'L' == k ? 'sizes_viewport' : 'sizes_inner'
		let target
		try {target = dom['tzp'+ k +'V']} catch(e) {}
		let prefix = k.toLowerCase() +'v'
		for (const p of Object.keys(data)) {
		//aItems.forEach(function(p) {
			let name = prefix + p.slice(0,1)
			try {
				let x
				if (-1 == isDomRect) {
					x = 'width' == p ? target.offsetWidth : target.offsetHeight
				} else {
					let method = measureFn(target, METRIC +'_'+ prefix)
					if (undefined !== method.error) {throw method.errorstring}
					x = 'width' == p ? method.width : method.height
					//type check
					if (runST) {x = 'width' == p ? undefined : '' }
					let typeCheck = typeFn(x)
					if ('number' !== typeCheck) {throw zErrType + typeCheck}
					data[p][name] = x
				}
			} catch(e) {
				log_error(1, METRIC +'_'+ p +'_'+ prefix + p.slice(0,1), e)
				data[p][name] = zErr
			}
		}
	})
	return data
}

/* AGENT */

const get_agent = (METRIC, os = isOS) => new Promise(resolve => {
	let oReported = {'useragent': {}, 'useragentdata': {}}
	let oComplex = {}, oData = {}, countFail = 0, countSuccess = 0
	/*
	windows:
	- FF116+ 1841425: windows hardcoded to 10.0 (patched 117 but 115 was last version for < win10)
	mac:
	- FF116+ 1841215: mac hardcoded to 10.15 (patched 117 but 115 was last release for < 10.15)
	android:
	- FF122+ 1865766: hardcod to 10.0 - partially backed out
	- FF123+ 1861847: hardcod oscpu/platform to 'Linux armv81'
	- FF126+ [pending: they shipped an intervention instead] 1860417: Linux added to appVersion + ua_os
	linux:
	- FF123+ 1861847: hardcode oscpu/platform to "Linux x86_64" (backed out? on hold? these are RFP's values anyway)
	- FF127+ 1873273: report non-x86_64 CPUs (including 32-bit x86) as "x86_64"
	*/

	/*
	- FF132+ 1711835 SPOOFED_PLATFORM dropped, is now hardcoded for all
	*/

	// RFP notation: nsRFPService.h
	let oRFP = {
		android: {
			appVersion: '5.0 (Android 10)', oscpu: 'Linux armv81', platform: 'Linux armv81', ua_os: 'Android 10; Mobile'
		},
		linux: {
			appVersion: '5.0 (X11)', oscpu: 'Linux x86_64', platform: 'Linux x86_64', ua_os: 'X11; Linux x86_64'
		},
		mac: {
			appVersion: '5.0 (Macintosh)', oscpu: 'Intel Mac OS X 10.15', platform: 'MacIntel', ua_os: 'Macintosh; Intel Mac OS X 10.15'
		},
		windows: {
			appVersion: '5.0 (Windows)', oscpu: 'Windows NT 10.0; Win64; x64', platform: 'Win32', ua_os: 'Windows NT 10.0; Win64; x64'
		}
	}
	// determine how far ahead to check versions in userAgent
		// e.g. if open-ended (+) then go 3 (current + next 2)
		// FUTURE: if ranged (-xx) then go 2 (or calculate using diff from xx)
			// i.e with 2 week cycles, we may end up with isVer + isVerExtra = "160-161"
			// i.e pocs for 160 and 162, but not 161
	let maxCheck = '+' == isVerExtra ? 3 : 1
	// add userAgent
	if (undefined !== os) {
		for (const k of Object.keys(oRFP)) {
			oRFP[k].userAgent = []
			let uaBase = 'Mozilla/5.0 (' + oRFP[k].ua_os +'; rv:'
			let isDroid = 'android' == k
			// allow future versions if open ended: FF release cadence is now every 2 weeks
			for (let x = 0; x < maxCheck; x++){
				let uaVer = isVer + x
				let uaRFP = uaBase + uaVer +'.0) Gecko/' + (isDroid ? uaVer +'.0' : '20100101') +' Firefox/'+ uaVer +'.0'
				oRFP[k].userAgent.push(uaRFP)
			}
		}
		// desktop mode: 1727775
		oRFP.android.userAgent = oRFP.android.userAgent.concat(oRFP.linux.userAgent)
	}
	//console.log(oRFP)

	let list = {
		// static
		appCodeName: ['Mozilla', true],
		appName: ['Netscape', [1]],
		product: ['Gecko', null],
		buildID: ['20181001000000', 1],
		productSub: ['20100101', 1/0],
		vendor: ['empty string', {1:1}],
		vendorSub: ['empty string'],
		// more complex
		appVersion: ['skip', []],
		platform: ['skip', {}],
		oscpu: ['skip', NaN],
		userAgent: ['skip'],
	}
	for (const p of Object.keys(list).sort()) {
		oData[p] = ''; oReported[METRIC][p] = '' // preset ordered objects
		let expected = list[p][0], sim = list[p][1]
		let isErr = false, str =''
		try {
			str = navigator[p]
			if (runST) {str = sim} else if (runSL) {
				// note: proxy lies are is only used on complex
				addProxyLie('Navigator.'+ p)
				// static we only check against expected: tampering is already recorded in
				// prototype lies and there is no need to record untrustworthy if it's expected
				if ('skip' !== expected) {str = ('FAKE '+ str).trim()}
			}
			let typeCheck = typeFn(str, true), expectedType = 'string'
			if (!isGecko) {
				// type check will throw an error for a string "undefined"
				if ('buildID' == p || 'oscpu' == p) {expectedType = 'undefined'}
			}
			if (expectedType !== typeCheck) {throw zErrType + typeFn(str)}
			if ('' == str) {str = 'empty string'}
		} catch(e) {
			isErr = true
			str = log_error(2, METRIC +'_'+ p, e)
		}
		if ('skip' !== expected) {
			outputStatic(p, str+'', expected, isErr)
		} else {
			oComplex[p] = [str+'', isErr]
		}
	}

	function outputStatic(property, reported, expected, isErr) {
		oReported[METRIC][property] = (isErr ? zErr : reported)
		//let isLies = isProxyLie('Navigator.'+ property)
		// prototypeLies doesn't pick everything up all the time: instead use expected
			// and because non-expected is lies
		// still notate slent fails so our count makes sense
		let isLies = reported !== expected
		let notation = (isErr || isLies) ? rfp_red : ''
		if (rfp_red == notation) {countFail++}
		addDisplay(2, METRIC +'_'+ property, reported, '', notation, (isErr ? false : isLies))
		let fpvalue = isErr ? zErr : (isSmart && isLies ? zLIE : reported)
		if (zLIE == fpvalue) {log_known(2, METRIC +'_'+ property, reported)}
		oData[property] = fpvalue
	}

	for (const k of Object.keys(oComplex)) {
		let reported = oComplex[k][0], isErr = oComplex[k][1]
		oReported[METRIC][k] = (isErr ? zErr : reported)
		let isLies = isProxyLie('Navigator.'+ k)
		if (!isLies) {
			let aFlags = []
			// prototypeLies doesn't pick everything up all the time: add some basic checks
				// note: may be valid, e.g. a fork uses a custom values
			if ('userAgent' == k | 'appVersion' == k) {
				// userAgent: e.g. Chameleon, Chrome Mask
				// appVersion: User-Agent Switcher
				aFlags = [' like','Chrome','WebKit','KHTML','Apple','Safari']
				for (let i=0; i < aFlags.length; i++) {
					if (reported.includes(aFlags[i])) {isLies = true; break}
				}
			}
			if (!isLies) {
				if ('userAgent' == k) {
					// check version: all platforms contain '; rv:' + version +'.0)'
					aFlags = []
					for (let x = 0; x < maxCheck; x++){aFlags.push(isVer + x)}
					let isVerCheck = false
					aFlags.forEach(function(item) {
						if (reported.includes('; rv:'+ item +'.0)')) {isVerCheck = true}
					})
					if (!isVerCheck) {isLies = true}
				} else if ('appVersion' == k) {
					// User-Agent Switcher
					if ('windows' == os) {isLies = '5.0 (Windows)' !== reported}
				} else if ('platform' == k) {
					// User-Agent Switcher
					if ('windows' == os) {isLies = 'Win32' !== reported}
				} else if ('oscpu' == k) {
					// User-Agent Switcher
					if ('windows' == os) {isLies = !reported.includes('Windows NT 10.0')
					}
				}
			}
		}
		let notation = isLies ? rfp_red : '' // in case os is undefined
		if (undefined !== os) {
			let rfpvalue = oRFP[os][k], isMatch = false
			isMatch = ('userAgent' == k ? rfpvalue.includes(reported) : rfpvalue === reported)
			notation = isMatch ? rfp_green : rfp_red
			// notate good desktopmode
			if ('userAgent' == k && isMatch && !isDesktop) {
				if (reported.includes('Linux')) {notation = desktopmode_green}
			}
			// catch non-errors and non-lies health failures
			if (notation.includes(cross)) {countFail++} else if (notation.includes(tick)) {countSuccess++}
		}
		addDisplay(2, METRIC +'_'+ k, reported, '', notation, (isErr ? false : isLies))
		// record value in oData
		let fpvalue = isErr ? zErr : (isSmart && isLies ? zLIE : reported)
		if (zLIE == fpvalue) {log_known(2, METRIC +'_'+ k, reported)}
		oData[k] = fpvalue
	}
	// add lookup
	addDetail('agent_reported', oReported) // add reported for matching/compares: e.g. iframes
	// add metric
	let strCount = (0 == countFail ? sg : sb) +'['+ countSuccess +'/'+ (countFail + countSuccess) +']'+ sc
	let agentnotation = (0 == countFail ? silent_rfp_green : silent_rfp_red)
	addBoth(2, METRIC, mini(oData), addButton(2, METRIC), agentnotation + strCount, oData)
	return resolve()
})

const get_agent_data = (METRIC, isMain = true) => new Promise(resolve => {
	// if only calling to harden check isBrave, return if already isBrave
	if (!isMain && isBrave) {return resolve(zSKIP)}

	function exit(hash, data ='', btn ='') {
		if (isMain) {
			addBoth(2, METRIC, hash, btn,'', data)
			// tweak return for comparing to iframe
			if (zErrLog == data) {data = zErr}
			sDetail[isScope]['agent_reported'][METRIC] = ('' == data ? hash : data)
		}
		return resolve(data)
	}
	try {
		let k = navigator.userAgentData
		if (runSE) {foo++} else if (runST) {k = 1} else if (runSI) {k = {}}
		let typeCheck = typeFn(k, true)
		if ('undefined' == typeCheck) {
			exit(typeCheck)
		} else {
			// type check
			if ('object' !== typeCheck) {throw zErrType + typeCheck}
			let expected = '[object NavigatorUAData]'
			if (expected !== k+'') {throw zErrInvalid +'expected '+ expected +' got '+ k+''}
			// https://developer.mozilla.org/en-US/docs/Web/API/NavigatorUAData/getHighEntropyValues
			navigator.userAgentData.getHighEntropyValues([
				'architecture','bitness','brands','formFactors','fullVersionList','mobile',
				'model','platform','platformVersion','uaFullVersion','wow64'
			]).then(res => {
				// new object
					// https://wicg.github.io/ua-client-hints/#dom-navigatorua-useragentdata
					// ToDo: by stepping thru the keys we can check consistency etc
				let uadata = {}
				for (const k of Object.keys(res).sort()) {
					if ('brands' == k || 'fullVersionList' == k) {
						// sort brands for stability from greasyBrandList
						let tmpobj = {}, newobj = {}
						res[k].forEach(function(item){
							// stabilize 'Not A Brand' from greasyChars
							let key = item.brand
							if ('Not' == key.slice(0,3) && key.includes('A') && 'Brand' == key.slice(-5)) {
								key = 'Not A Brand'
							}
							tmpobj[key] = 'fullVersionList' == k ? reduceVer(item.version, k+'_'+key) : item.version
						})
						for (const k of Object.keys(tmpobj).sort()) {newobj[k] = tmpobj[k]}
						uadata[k] = newobj
					} else {
						uadata[k] = 'uaFullVersion' == k ? reduceVer(res[k], k) : res[k]
					}
				}
 				exit(mini(uadata), uadata, addButton(2, METRIC))
			}).catch(function(err){
				exit(err, zErrLog)
			})
		}
	} catch(e) {
		exit(e, zErrLog)
	}
})

function get_agent_workers() {
	if (gRun && sectionIgnore.includes('agent')) {return}
	// control
	let list = ['appCodeName','appName','appVersion','platform','product','userAgent']
	let oCtrl = {}, r
	list.forEach(function(prop) {
		try {
			r = navigator[prop]
			if ('string' !== typeof r) {throw zErr}
			if ('' ==r) {r = 'empty string'}
		} catch(e) {
			r = zErr
		}
		oCtrl[prop] = r
	})
	let control = mini(oCtrl)

	// web
	let scope0 = 'worker', metric0 = 'agent_'+ scope0, target0 = dom[metric0], test0 =''
	if (isFile) {
		target0.innerHTML = zSKIP
	} else {
		try {
			let workernav = new Worker('js/'+ scope0 +'_agent.js')
			target0.innerHTML = zF
			workernav.addEventListener('message', function(e) {
				//console.log(scope0, e.data)
				test0 = mini(e.data)
				target0.innerHTML = test0 + (test0 == control ? match_green : match_red)
				workernav.terminate
			}, false)
			workernav.postMessage('')
		} catch(e) {
			target0.innerHTML = log_error(2, metric0, e, scope0)
		}
	}
	// shared
	let scope1 = 'worker_shared', metric1 = 'agent_'+ scope1, target1 = dom[metric1], test1 =''
	try {
		let sharednav = new SharedWorker('js/'+ scope1 +'_agent.js')
		target1.innerHTML = zF
		sharednav.port.addEventListener('message', function(e) {
			//console.log('scope1', e.data)
			test1 = mini(e.data)
			target1.innerHTML = test1 + (test1 == control ? match_green : match_red)
			sharednav.port.close()
		}, false)
		sharednav.port.start()
		sharednav.port.postMessage('')
	} catch(e) {
		target1.innerHTML = log_error(2, metric1, e, scope1)
	}
	// service
	let scope2 = 'worker_service', metric2 = 'agent_'+ scope2, target2 = dom[metric2], test2 =''
	target2.innerHTML = zF // assume failure
	try {
		// register
		navigator.serviceWorker.register('js/'+ scope2 +'_agent.js').then(function(swr) {
			let sw
			if (swr.installing) {sw = swr.installing}
			else if (swr.waiting) {sw = swr.waiting}
			else if (swr.active) {sw = swr.active}
			sw.addEventListener('statechange', function(e) {
				if ('activated' == e.target.state) {
					sw.postMessage('')
				}
			})
			if (sw) {
				// listen
				let channel = new BroadcastChannel('sw-agent')
				channel.addEventListener('message', event => {
					//console.log('agent service', event.data.msg)
					test2 = mini(event.data.msg)
					target2.innerHTML = test2 + (test2 == control ? match_green : match_red)
					// unregister & close
					swr.unregister().then(function(boolean) {})
					channel.close()
				})
			} else {
				target2.innerHTML = zF +' ['+ sw +']'
			}
		},
		function(e) {
			target2.innerHTML = log_error(2, metric2, e, scope2)
		})
	} catch(e) {
		target2.innerHTML = log_error(2, metric2, e, scope2)
	}
}

/* OUTPUT */

const outputFD = () => new Promise(resolve => {
	if (gRun && sectionIgnore.includes('feature')) {return resolve()}

	let oArch = {}
	// isArchArray can only be 32, 64, zErr or zNA
	let METRIC = 'architecture', m = 'array'
	addDisplay(3, METRIC +'_'+ m, isArchArray + (Number.isInteger(isArchArray) ? 'bit' : ''))
	oArch[m] = isArchArray

	// arch infinity
		// sometimes my windows chrome on reruns returns 127 instead of 255
	let value; m = 'infinity'
	try {
		const f = new Float32Array([Infinity - Infinity])
		value = new Uint8Array(f.buffer)[3]
	} catch(e) {
		log_error(3, METRIC +'_'+ m, e); value = zErr
	}
	addDisplay(3, METRIC +'_'+ m, value)
	oArch[m] = value

	// arch simd
		// https://github.com/GoogleChromeLabs/wasm-feature-detect | https://wasm-feature-detect.surma.technology/
		// not entirely sure this returns false on non-simd
	// in gecko ~2% of devices lack SIMD support | ~1% is 32bit ARM which is already distinguishable
		// (audio/math) but we're working on that. The other ~1% come from old-timey devices
	// all the other wasm features are IIUIC equivalency of engine/version e.g. typeReflection was added in FF160 nightly
	/* 2026
		0.573% │ Intel Sandy/Ivy/Haswell Pentium & Celeron — SSE4.x fused off
		0.153% │ Core 2-era Pentium Dual-Core / Celeron E-series
		0.103% │ AMD K8/K10 — Phenom, Athlon II, Sempron, Turion
		0.054% │ Core 2 Conroe/Merom
		0.051% │ Generic QEMU/KVM virtual CPUs (qemu64/kvm64 stop at SSE3)
		0.031% │ AMD Bobcat (has SSE4a, not SSE4.1)
		0.027% │ AMD Llano A-series
		0.002% │ Bonnell/Saltwell Atom
	*/
	m = 'simd'
	try {
		// note: javascript.options.wasm requires a page reload, but we'll test everytime regardless
		if (undefined == window.WebAssembly) {
			value = 'undefined'
		} else {
			let test = [0,97,115,109,1,0,0,0,1,5,1,96,0,1,123,3,2,1,0,10,10,1,8,0,65,0,253,15,253,98,11]
			value = WebAssembly.validate(new Uint8Array(test)) ? true : false
		}
	} catch(e) {
		log_error(3, METRIC +'_'+ m, e); value = zErr
	}
	addDisplay(3, METRIC +'_'+ m, value)
	oArch[m] = value

	// isArchString is always a string: zNA, zErr or an upper bound
	m = 'string'
	addDisplay(3, METRIC +'_'+ m, isArchString)
	oArch[m] = isArchString
	// isArchWebGPU: undefined, true, null or zErr
	m = 'webgpu', value = isVer > 151 ? isArchWebGPU : zNA
	addDisplay(3, METRIC +'_'+ m, value)
	oArch[m] = value
	// add arch obj
	addData(3, METRIC, oArch, mini(oArch))

	// platform
	METRIC = 'platform'; m = 'os'
	let aOS = [], oOS = {}, display = ''
	// isOS
	if (!isGecko && undefined == isOS) {
		value = zNA; display = zNA
	} else {
		if (undefined == isOS) {
			value = zErr; display = isOSErr || zErr
		} else {
			value = isOS; display = isOS
		}
	}
	addDisplay(3, METRIC, display)
	oOS[m] = value
	// css: if browser.display.use_document_fonts is 0 we get all four | docfont metric is recorded elsewhere
		// os_css is really just a reflection of detected fonts
	m = 'os_css'
	try {
		let target = dom.tzpOS.children
		for (const k of Object.keys(target)) {
			let w = target[k].getBoundingClientRect().width
			if (w > 0) {aOS.push(target[k].innerText)}
		}
		if (0 == aOS.length) {aOS = 'none'} else {aOS = aOS.join(', ')}
	} catch (e) {
		log_error(3, METRIC +'_'+ m, e); aOS = zErr
	}
	oOS[m] = aOS
	addData(3, METRIC, oOS, mini(oOS))
	// line ending size: can differ between platforms: e.g. 4 on windows, 3 on linux
	m = 'os_line_ending'
	try {
		value = new Blob(['a\nb'], {endings: 'native'}).size
	} catch (e) {
		log_error(3, METRIC +'_'+ m, e); value = zErr
	}
	oOS[m] = value
	addData(3, METRIC, oOS, mini(oOS))
	addDisplay(3, m, value)

	if (!isGecko) {
		let aList = ['browser_branding','browser_version']
		aList.forEach(function(item) {addBoth(3, item, zNA)})
		aList = ['tzpWordmark','tzpResource']
		aList.forEach(function(item) {addDisplay(3, item, zNA)})
		// browser
			// generally we're not interested in returning names of forks etc, but
			// we can/do distinguish some (e.g. Brave) or the engine needs proper case
		let isBrowser = isBrave ? 'Brave' : isEngine
		if ('servo' == isBrowser) {isBrowser = 'Servo'} else if ('ladybird' == isBrowser) {isBrowser = 'Ladybird'} // proper case
		addBoth(3, 'browser', isBrowser)
		return resolve()
	}

	// BRANDING
	METRIC = 'browser_branding'
	let oBranding = {}, wType, hType, w, h, isLogo, isWordmark
	// about:logo: FF152+ 1610528 no longewr web-accessible
	m = 'logo'
	try {
		w = dom.tzpAbout.width, h = dom.tzpAbout.height
		if (runSE) {foo++} else if (runST) {w += '', h = null}
		wType = typeFn(w), hType = typeFn(h)
		if ('number' !== wType || 'number' !== hType) {throw zErrType + wType +' x '+ hType}
		isLogo = w +' x '+ h
	} catch(e) {
		isLogo = zErr; log_error(3, METRIC +'_'+ m, e)
	}
	oBranding[m] = isLogo
	// about-wordmark.svg
		// we were using width/height but in beta/dev 148 (may have started earlier) offscreen would
		// produce different and unstable results (see below) so instead we will use naturalW/H
	// ToDo: if I can work out how to make w/h stable and different this may help expose other methods
		// to differentiate channels and PB mode
	m = 'wordmark'
	try {
		let isHidden, isOffscreen
		// hidden
		w = dom.tzpBrandHidden.naturalWidth, h = dom.tzpBrandHidden.naturalHeight
		if (runSE) {foo++} else if (runST) {w = true, h += ''}
		wType = typeFn(w), hType = typeFn(h)
		if ('number' !== wType || 'number' !== hType) {throw zErrType + wType +' x '+ hType}
		isHidden = w +' x '+ h
		// offscreen
		/*
		stable is one line "Firefox Browser" 336 x 48 - stable and matches
		nightly is two lines "Firefox | Nightly" 300 x 109 - stable and matches
		dev is two lines "Firefox | Developer"
			hidden			300 x 109
			offscreen		628 x 227 <-- 1st time in a session and wtf ALWAYS THIS in PB windows
			offscreen		615 x 223 <-- thereafter
		beta is one line: "Firefox"
			hidden			300 x 67
			offscreen		628 x 140 <-- 1st time in a session and wtf ALWAYS THIS in PB windows
			offscreen		615 x 137 <-- thereafter
			but offscreen should be 300 x 67

		note: a 1+ sec pause before testing on gLoad solves stability but keeps the non-match
		but I don't think this adds anything entropy wise
		*/
		isOffscreen = dom.tzpBrand.naturalWidth +' x '+ dom.tzpBrand.naturalHeight
		if (isHidden !== isOffscreen) {isHidden += ', ' + isOffscreen}
		isWordmark = isHidden
	} catch(e) {
		isWordmark = zErr; log_error(3, METRIC +'_'+ m, e)
	}
	oBranding[m] = isWordmark
	let hash = mini(oBranding)
	let notation = isBB ? ('c30ba703' == hash ? bb_green : bb_red) : '' // BB: logo 24x24 wordmark 0x0
	addDisplay(3, METRIC, 'logo: '+ isLogo +' wordmark: '+ isWordmark,'', notation)
	addData(3, METRIC, oBranding, hash)

	// BROWSER
	addBoth(3, 'browser', (isMB ? 'Mullvad Browser' : (isTB ? 'Tor Browser' : 'Firefox')))

	// eval
	METRIC = 'eval.toString'
	try {
		let len = eval.toString().length
		if (runST) {len = 43}
		if (37 !== len) {throw zErrInvalid +'expected 37: got '+ len}
	} catch(e) {
		log_error(3, METRIC, e)
	}

	// version
	addBoth(3, 'browser_version', ('' !== isVerExtra ? isVer + isVerExtra : isVer))
	// set metricsPrefix
	if (isGecko && isSmart) {
		metricsPrefix = (isMB ? 'MB' : (isTB ? 'TB': 'FF')) + isVer + isVerExtra +'-'+ (isOS || 'unknown') +'-'
	}
	return resolve()
})

const outputScreen = (isResize = false) => new Promise(resolve => {
	if (gRun && sectionIgnore.includes('screen')) {return resolve()}
	oScreenInfo = {} // reset

	let isElementFS = document.fullscreen || document.webkitIsFullscreen || false
	try {
		dom.tzpIframe.setAttribute('src', 'javascript:false')
		dom.tzpDataURI.setAttribute('src', 'javascript:false')
	} catch(e) {} // block content scripts

	Promise.all([
		get_scr_position_screen('position_screen'),
		get_scr_position_window('position_window'),
		get_scr_pixels('pixels', isResize),
		get_scr_orientation('orientation'),
		get_scr_measure(isElementFS),
	]).then(function(){
		get_scr_dataURIs_match('screen_dataURIs_match', isResize)
		// add listeners once
		if (gLoad && isDesktop) {
			window.addEventListener('resize', function(){outputSection(1, true)})
		}
		return resolve()
	})
})

const outputAgent = () => new Promise(resolve => {
	if (gRun && sectionIgnore.includes('agent')) {return resolve()}

	Promise.all([
		// keep order: useragent creates agent_reported lookup, and the others add to it
		get_agent('useragent'), // 
		get_agent_data('useragentdata'),
	]).then(function(){
		// make agent_reported same structure as section
		let newobj = {}, data = sDetail[isScope].agent_reported
		for (const k of Object.keys(data).sort()) {
			if ('object' == typeof data[k]) {newobj[k] = {'hash': mini(data[k]), 'metrics': data[k]}} else {newobj[k] = data[k]}
		}
		sDetail[isScope].agent_reported = newobj
		return resolve()
	})
})

countJS(1)
