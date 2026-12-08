'use strict';

/* USER */
/* https://developer.mozilla.org/en-US/docs/Web/Security/Defenses/User_activation */

function exitUserFS() {
	try {document.exitFullscreen()} catch(e) {}
}

const outputUserAgentOpen = (METRIC) => new Promise(resolve => {
	let list = ['appCodeName','appName','appVersion','buildID','oscpu',
		'platform','product','productSub','userAgent','vendor','vendorSub']
	
	let data = {'useragent': {}, 'useragentdata': {}}
	let newWin = window.open()
	let newNavigator = newWin.navigator

	function exit(value) {
		newWin.close()
		data['useragentdata'] = value
		// make agent_reported same structure as section
		let newobj = {}
		for (const k of Object.keys(data).sort()) {
			if ('object' == typeof data[k]) {newobj[k] = {'hash': mini(data[k]), 'metrics': data[k]}} else {newobj[k] = data[k]}
		}
		data = newobj
		// hash
		let hash = mini(data)
		const ctrlHash = mini(sDetail.document.agent_reported)
		// output
		if (hash == ctrlHash) {
			hash += match_green
		} else {
			addDetail(METRIC, data)
			hash += addButton(2, METRIC) + match_red
		}
		addDisplay(2, METRIC, hash)
		return resolve()
	}

	// useragent
	list.forEach(function(p) {
		let r
		try {
			r = newNavigator[p]
			let typeCheck = typeFn(r, true), expectedType = 'string'
			if (!isGecko) {
				// type check will throw an error for a string "undefined"
				if ('buildID' == p || 'oscpu' == p) {expectedType = 'undefined'}
			}
			if (expectedType !== typeCheck) {throw zErr}
			if ('' == r) {r = 'empty string'}
		} catch(e) {
			r = e
		}
		data['useragent'][p] = r+''
	})
	// useragentdata
	try {
		let r = newNavigator.userAgentData
		let typeCheck = typeFn(r, true)
		if ('undefined' == typeCheck) {
			exit(typeCheck)
		} else {
			if ('object' !== typeCheck) {throw zErr}
			if ('[object NavigatorUAData]' !== r+'') {throw zErr}
			r.getHighEntropyValues([
				'architecture','bitness','brands','formFactors','fullVersionList','mobile',
				'model','platform','platformVersion','uaFullVersion','wow64'
			]).then(res => {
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
							tmpobj[key] = 'fullVersionList' == k ? reduceVer(item.version) : item.version
						})
						for (const k of Object.keys(tmpobj).sort()) {newobj[k] = tmpobj[k]}
						uadata[k] = newobj
					} else {
						uadata[k] = 'uaFullVersion' == k ? reduceVer(res[k]) : res[k]
					}
				}
 				exit(uadata)
			}).catch(function(err){
				exit(err+'')
			})
		}
	} catch(e) {
		exit(e+'')
	}
})

const outputUserAudio = (METRIC) => new Promise(resolve => {
	// oscillator
	const get_oscillator = (metric) => new Promise(resolve => {
		let btn =''
		function exit(value, data) {
			if ('object' == typeof data) {
				sDetail[isScope][metric] = data
				btn = addButton(11, metric)
				if (isBraveSmart) {value = 'protected '+ s99 +'('+ value +')'+ sc}
			}
			addDisplay(11, metric, value, btn)
			if ('string' == typeof data) {value = data}

			if (isBraveSmart) {value = 'protected'}
			return resolve([metric, value])
		}
		try {
			if (runSE) {foo++}
			let results = [],
				audioCtx = new window.AudioContext
			let oscillator = audioCtx.createOscillator(),
				analyser = audioCtx.createAnalyser(),
				gain = audioCtx.createGain(),
				scriptProcessor = audioCtx.createScriptProcessor(4096, 1, 1)

			gain.gain.value = 0
			oscillator.type = 'triangle'
			oscillator.connect(analyser)
			analyser.connect(scriptProcessor)
			scriptProcessor.connect(gain)
			gain.connect(audioCtx.destination)

			scriptProcessor.onaudioprocess = function(bins) {
				try {
					bins = new Float32Array(analyser.frequencyBinCount)
					analyser.getFloatFrequencyData(bins) // JSShelter errors here
					if ('object' !== typeFn(bins)) {throw zErrType +'Float32Array: '+ typeFn(bins)}
					for (let i=0; i < bins.length; i++) {results.push(bins[i])}
					analyser.disconnect()
					scriptProcessor.disconnect()
					gain.disconnect()
					// output
					if (runSL) {results = []}
					let typeCheck = typeFn(results[0])
					if ('number' !== typeCheck) {throw zErrType + typeCheck}
					let hash = mini(results)
					exit(hash, results)
				} catch(e) {
					exit(log_error(11, metric, e), e+'')
				}
			}
			oscillator.start(0)
		} catch(e) {
			exit(log_error(11, metric, e), e+'')
		}
	})
	// hybrid
	const get_oscillator_compressor = (metric) => new Promise(resolve => {
		let btn =''
		function exit(value, data) {
			if ('object' == typeof data) {
				sDetail[isScope][metric] = data
				btn = addButton(11, metric)
				if (isBraveSmart) {value = 'protected '+ s99 +'('+ value +')'+ sc}
			}
			addDisplay(11, metric, value, btn)
			if ('string' == typeof data) {value = data}
			if (isBraveSmart) {value = 'protected'}
			return resolve([metric, value])
		}
		try {
			let results = []
			let audioCtx = new window.AudioContext,
				oscillator = audioCtx.createOscillator(),
				analyser = audioCtx.createAnalyser(),
				gain = audioCtx.createGain(),
				scriptProcessor = audioCtx.createScriptProcessor(4096, 1, 1)

			// compressor
			let compressor = audioCtx.createDynamicsCompressor()
			compressor.threshold && (compressor.threshold.value = -50)
			compressor.knee && (compressor.knee.value = 40)
			compressor.ratio && (compressor.ratio.value = 12)
			compressor.reduction && (compressor.reduction.value = -20)
			compressor.attack && (compressor.attack.value = 0)
			compressor.release && (compressor.release.value = .25)

			gain.gain.value = 0 // 0 volume
			oscillator.type = 'triangle' // wave
			oscillator.connect(compressor)
			compressor.connect(analyser)
			analyser.connect(scriptProcessor)
			scriptProcessor.connect(gain)
			gain.connect(audioCtx.destination)

			scriptProcessor.onaudioprocess = function(bins) {
			try {
					bins = new Float32Array(analyser.frequencyBinCount)
					analyser.getFloatFrequencyData(bins) // JSShelter errors here
					if ('object' !== typeFn(bins)) {throw zErrType +'Float32Array: '+ typeFn(bins)}
					for (let i=0; i < bins.length; i++) {results.push(bins[i])}
					analyser.disconnect()
					scriptProcessor.disconnect()
					gain.disconnect()
					// check
					if (runSE) {foo++} else if (runSL) {results = []}
					let typeCheck = typeFn(results[0])
					if ('number' !== typeCheck) {throw zErrType + typeCheck}
					let hash = mini(results)
					exit(hash, results)
				} catch(e) {
					exit(log_error(11, metric, e), e+'') // user test: reflect error entropy
				}
			}
			oscillator.start(0)
		} catch(e) {
			exit(log_error(11, metric, e), e+'') // user test: reflect error entropy
		}
	})
	// run
	let section = {}
	function run() {
		let notation = rfp_red
		try {
			let tStart = nowFn()
			let test = new window.AudioContext
			Promise.all([
				get_oscillator(METRIC +'_oscillator'),
				get_oscillator_compressor(METRIC +'_oscillator_compressor'),
			]).then(function(results){
				section[results[0][0]] = results[0][1] // oscillator
				section[results[1][0]] = results[1][1] // oscillator_compressor
				let obj = {}
				for (const k of Object.keys(section).sort()) {obj[k.replace('audio_test_', '')] = section[k]}
				let hash = mini(obj)
				addDetail(METRIC, obj)
				if (isVer < 162) {
					if (64 == isArchArray) {
						if ('e2bbb839' == hash) {
							// {"oscillator": "5b3956a9", "oscillator_compressor": "e08487bf"}
							notation = sgtick+'x86_64/amd_64]'+sc
						} else if ('011d0e6e' == hash) {
							// {"oscillator": "f263f055", "oscillator_compressor": "1f38e089"}
							notation = sgtick+'ARM64/aarch64]'+sc
						}
					} else if ('75398d16' == hash) {
						// {"oscillator": "e9f98e24", "oscillator_compressor": "bafe56d6"}
						notation = sgtick+'x86/i686/ARMv7]'+sc
					}
				} else if (162 == isVer) {
					// FF162+: 2089739 use fdlibm_expf instead of fdlibm_powf
					if (64 == isArchArray) {
						if ('5e857954' == hash) {
							// {"oscillator": "5b3956a9", "oscillator_compressor": "49b916bf"}
							notation = sgtick+'x86_64/amd_64]'+sc
						} else if ('53df628c' == hash) {
							// {"oscillator": "f263f055", "oscillator_compressor": "c44a5db9"}
							notation = sgtick+'ARM64/aarch64]'+sc
						}
					} else if ('1d489f4d' == hash) {
						// {"oscillator": "e9f98e24", "oscillator_compressor": "57ca0712"}
						notation = sgtick+'x86/i686/ARMv7]'+sc
					}
				} else {
					// FF163+ 2093385 use faster exponentiation for compressor attack smoothing
					if (64 == isArchArray) {
						if ('d78b451b' == hash) {
							// {"oscillator": "5b3956a9", "oscillator_compressor": "0829e67c"}
							notation = sgtick+'x86_64/amd_64]'+sc
						} else if ('884b62b1' == hash) {
							// {"oscillator": "f263f055", "oscillator_compressor": "ac615add"}
							notation = sgtick+'ARM64/aarch64]'+sc
						}
					} else if ('' == hash) {
						// ToDo: 32bit
						notation = sgtick+'x86/i686/ARMv7]'+sc
					}
				}
				addDisplay(11, METRIC, hash, addButton(0, METRIC, Object.keys(section).length +' metrics'), notation)
				if (isPerf) {
					sDataTemp['perf'].push([2, METRIC, performance.now() - tStart, performance.now()])
					output_perf(METRIC)
				}
				return resolve()
			})
		} catch(e) {
			addDisplay(11, METRIC, log_error(11,'audio2', e), '', notation)
			return resolve()
		}
	}
	// start
	Promise.all([
		get_isAudioNoise(11),
		outputPrototypeLies(),
	]).then(function(){
		run()
	})
})

const outputUserFS = (METRIC) => new Promise(resolve => {
	// note: this function is only called if not already in fsElement
	gFS = false
	try {
		if (isDesktop) {
			// desktop: use documentElement
				// we can scroll, click, view everything
				// let the resize event trigger running the section
				// let get_scr_measure check for document.fullscreen and fill in the display
				// use svh because otherwise the height is the full document height
			Promise.all([
				document.documentElement.requestFullscreen()
			]).then(function(){
				outputUserOrientationLock()
				return resolve()
			})
		} else {
			let element = dom.tzpFS
			Promise.all([
				element.requestFullscreen()
			]).then(function(){
				Promise.all([
					get_scr_fs_measure(true)
				]).then(function(){
					outputUserOrientationLock()
					exitUserFS()
					return resolve()
				})
			})
		}
	} catch(e) {
		addDisplay(1, METRIC, log_error(1, METRIC, e))
		return resolve()
	}
})

const outputUserOrientationLock = () => new Promise(resolve => {
	// we only need to call this if entering isElementFS: use gc class (global clear)
	// i.e no need to run it on resize
	const METRIC = 'orientation_lock'
	async function lock(orientation) {
		try {
			await screen.orientation.lock(orientation)
			if (!isDesktop) {notation = rfp_green}
			unlock()
			display(zS)
		} catch (e) {
			if (isDesktop && 'NotSupportedError: Operation is not supported' == e+'') {notation = rfp_green}
			display(log_error(11, METRIC, e))
		}
	}
	async function unlock() {
		try {await screen.orientation.unlock()} catch (e) {}
	}
	function display(value) {
		dom[METRIC].innerHTML = value + (isSmart ? notation : '')
		return resolve()
	}

	let notation = rfp_red
	// we expect this to only be available on android and _some_ Windows
		// 1983483: shipped FF144 | RFP: 2059465 to disable on Windows
	try {
		// get current orientation
		let state = screen.orientation.type
		let typeCheck = typeFn(state)
		if ('string' !== typeCheck) {throw zErrType + typeCheck}
		let aValid = ['landscape','landscape-primary','portrait','portrait-primary']
		if (!aValid.includes(state)) {throw zErrInvalid + state}
		// lock to current orientation
		lock(state)
	} catch(e) {
		display(log_error(11, METRIC, e))
	}
})

const outputUserNewWin = (METRIC) => new Promise(resolve => {
	let sizes = [], // inner history
		n = 1, // setInterval counter
		notation = rfp_red

	try {
		let current = window.innerWidth +' x '+ window.innerHeight
		// open
			// was: tests/newwin.html
			// use about:blank (same as forcing a delay with a non-existant website)
		let newWin = window.open('about:blank','width=9000,height=9000')
		//let newWin = window.open('tests/newwin.html','width=9000,height=9000')
		let w = newWin.innerWidth, h = newWin.innerHeight
		let value = w +' x '+ h // 1st measurement
		//value = (w + 50) +' x '+ (h + 20) // test
		sizes.push(value)

		function check_newwin() {
			let changes = 0
			let prev = value
			for (let k=0; k < sizes.length; k++) {
				if (sizes[k] !== prev ) {changes++;	value += s1 +' &#9654 <b>['+ k +']</b> '+ sc + sizes[k]}
				prev = sizes[k]
			}
			// output
			if (0 == changes && value == current) {
				// we compare to current window as part of the test
				// or mitigations are we open in a new tab not a new window
				if (return_lb(w,h)) {notation = rfp_green}
			}
			addDisplay(1, METRIC, value,'', notation)
			return resolve()
		}
		function build_newwin() {
			// check n times as fast as we can/dare
			if (n == 150) {
				clearInterval(checking)
				check_newwin()
			} else {
				// grab metrics
				try {
					sizes.push(newWin.innerWidth +' x '+ newWin.innerHeight)
				} catch(e) {
					clearInterval(checking)
					// if not 'permission denied', eventually we always get
					// NS_ERROR_UNEXPECTED which we can ignore. Always output
					//console.log(e)
					//console.log(n, sizes)
					check_newwin()
				}
			}
			n++
		}
		let checking = setInterval(build_newwin, 3)

	} catch(e) {
		addDisplay(1, METRIC, log_error(1, METRIC, e),'', notation)
		return resolve()
	}
})

const outputUserPointer = (METRIC, event) => new Promise(resolve => {
	// ToDo: also look at radiusX/Y, screenX/Y, clientX/Y
	// https://gitlab.torproject.org/tpo/applications/tor-browser/-/issues/28535#note_2906361
	if (window.PointerEvent === undefined) {
		addDisplay(7, METRIC, 'undefined')
		return resolve()
	}
	let oData = {'pointerdown': {}, 'pointerrawupdate': isPointerRawUpdate}
	let oList = {
		isPrimary: 'boolean', // RFP true
		pressure: 'number', // RFP: 0 if not active, 0.5 if active
		mozPressure: 'number',
		pointerType: 'string', // RFP mouse
		mozInputSource: 'number', // mouse = 1, pen = 2, touch = 5
		tangentialPressure: 'number', // RFP 0
		tiltX: 'number', // RFP 0
		tiltY: 'number', // RFP 0
		twist: 'number', // RFP 0
		width: 'number', // RFP 1
		height: 'number', // RFP 1
		altitudeAngle: 'number',
		azimuthAngle: 'number',
	}
	if (!isGecko) {
		oList.mozPressure = 'undefined'
		oList.mozInputSource = 'undefined'
	}
	for (const k of Object.keys(oList).sort()) {
		let value = event[k], expected = oList[k], typeCheck = typeFn(value)
		if (typeCheck !== expected) {
			value = zErrType + typeCheck
		}
		if ('undefined' == typeCheck) {value += ''}
		oData['pointerdown'][k] = value
	}
	let hash = mini(oData), btn = addButton(7, METRIC)
	sDetail[isScope][METRIC] = oData
	addDisplay(7, METRIC, hash, btn)
	return resolve()
})

const outputUserStorageManager = (isUserTest = false, METRIC = 'storage_manager') => new Promise(resolve => {
	// note: delay = 0 and !isUSerTest = silent run if permission granted on main TZP test
	let notation = rfp_red
	function exit(value) {
		addDisplay(6, METRIC, value,'', notation)
		return resolve()
	}
	try {
		if (undefined == navigator.storage) {
			exit('undefined')
		} else {
			navigator.storage.persist().then(function(persistent) {
				navigator.storage.estimate().then(estimate => {
					// we don't care about estimate.usage
					let bytes = estimate.quota // bytes
					let typeCheck = typeFn(bytes)
					if ('number' === typeCheck && Number.isInteger(bytes)) {
						let value = lookup_storage_bucket('manager', bytes)
						value += ' ['+ bytes +']'
						if (isProxyLie('StorageManager.estimate')) {
							value = log_known(6, METRIC, value)
						} else {
							// 1781277 RFP can only be exactly 10GiB or 50GiB
							if (10737418240 == bytes || 53687091200 == bytes) {notation = rfp_green}
						}
						exit(value)
					} else {
						throw zErrType + typeCheck
					}
				}).catch(function(e){exit(log_error(6, METRIC, e))})
			}).catch(function(e){exit(log_error(6, METRIC, e))})
		}
	} catch(e) {exit(log_error(6, METRIC, e))}
})

const outputUserTimingAudio = (METRIC) => new Promise(resolve => {
	// contexttime: geckoview
		// TypeError: undefined (with and with and w/out RFP)) on first run sometimes (and sometimes subsequent runs)
		// seen in FF139 stable, 141 beta, 142 nightly
	let aList = ['contexttime','performancetime'], oTime = {}, audioCtx, source, rAF 
	aList.forEach(function(k){
		gData.timing[k] = []
		oTime[k] = []
	})
	// collect
	function collectTimestamps() {
		const ts = audioCtx.getOutputTimestamp();
		oTime.contexttime.push(ts.contextTime * 1000)
		oTime.performancetime.push(ts.performanceTime)
		rAF = requestAnimationFrame(collectTimestamps); // Reregister itself
		if (oTime.contexttime.length > 20) {stop()}
	}
	// record
	try {
		audioCtx = new AudioContext()
		source = new AudioBufferSourceNode(audioCtx);
		source.start(0);
		rAF = requestAnimationFrame(collectTimestamps)
	} catch(e) {
		addDisplay(17, METRIC, log_error(17, METRIC, e),'', rfp_red)
		return resolve()
	}
	// finish
	function stop() {
		source.stop(0)
		cancelAnimationFrame(rAF)
		aList.forEach(function(k){
			let data = oTime[k]
			data = dedupeArray(data)
			// contextTime: if the first value (we deduped) is 0 then we need to drop it
				// otherwise the first diff causes an offset to our 60FPS timing as rAF catches up: e.g.
				// 0, 10, 26.6, 43.3, 76.6, 110, 143.3, 160, 176.6, 193.3, 210, 243.3
				// 0, 10, 26.6, 43.3
				// ^ should be 0, 16.6, 33.3: i.e the [0, 10, 26.6...] we drop the start point of 0
				// after that everythng is in sync
			if ('contexttime' == k && 0 == data[0]) {data = data.slice(1)}
			gData.timing[k] = data
		})
		Promise.all([
			get_timing(METRIC)
		]).then(function(){
			return resolve()
		})
	}
})

function outputUser(x, event) {
	// manual tests: require user initiated, permissions, transient activity

	// do nothing
	if (isBlock || !gClick) {return}
	// if already in fullscreenElement, nothing to do
		// we already did it when entering and resize picks up changes
	let wasF11 = false
	if ('fullscreenElement' == x) {
		if (document.fullscreen || document.webkitIsFullscreen) {
			return
		}
		if (isDesktop) {
			// desktop resize doesn't always happen e.g. no letterboxing and changing from F11
			// we can check display-mode before requesting and if true call measuring
			// like we do in android (because there is _by default_ no resize event)
			wasF11 = window.matchMedia('(display-mode:fullscreen').matches
		}
	}

	sDataTemp.display.manual = {} // reset display data
	gClick = false // prevent other tests
	gRun = false // reset
	get_isPerf() // reset
	isScope = 'manual'

	// promise
	var promiseTest = async function(x) {
		if ('agent_open' == x) { return(outputUserAgentOpen(x))}
		if ('audio_test' == x) { return(outputUserAudio(x))}
		if ('fullscreenElement' == x) { return(outputUserFS(x))}
		if ('newwin' == x) { return(outputUserNewWin(x))}
		if ('pointer_event' == x) { return(outputUserPointer(x, event))}
		if ('storage_manager' == x) { return(outputUserStorageManager(true))}
		if ('timing_audio' == x) { return(outputUserTimingAudio(x))}
	}

	// ToDo: add an x option to run all (except FS)
	if ('all' == x) {

	} else {
		try {dom[x] = ''} catch(e) {} // clear
		// clear additional
		try {dom[x +'_data'] = ''} catch(e) {} // clear
		try {
			let items = document.getElementsByClassName('u'+x)
			for (let i=0; i < items.length; i++) {items[i].innerHTML = '&nbsp'}
		} catch(e) {}
		let noDelay = ['audio','newwin', 'timing_audio']
		let delay = noDelay.includes(x) ? 0 : 170
		setTimeout(function() {
			Promise.all([
				promiseTest(x)
			]).then(function(){
				gClick = true
				let target = sDataTemp.display.manual
				for (const k of Object.keys(target)) {dom[k].innerHTML = target[k]}
				// trigger a manual measure if desktop + wasF11 and testing fullscreenElement
				if (true === wasF11) {
					//get_scr_fs_measure(true) // a timing issue? I always get a width of 8
					outputSection('screen') // this works
				}
			})
		}, delay)
	}
}

countJS('user')
