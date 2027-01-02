'use strict';

const get_battery = (METRIC) => new Promise(resolve => {
	// https://developer.mozilla.org/en-US/docs/Web/API/Navigator/getBattery
	// blink only (and FF43-51 which is blocked)

	function exit(value, data = '') {
		addBoth(7, METRIC, value,'','', data)
		return resolve()
	}
	try {
		let value = navigator.getBattery
		if (runST) {value = ''}
		let typeCheck = typeFn(value)
		if ('undefined' == typeCheck) {
			// any engine e.g. disabled by fork or due to sandboxing etc
			exit(typeCheck)
		} else if (!isBlink && !isUndefined) {
			// non-blink known engine
			throw zErrInvalid +'expected undefined: got '+ typeCheck
		} else {
			// blink
			if ('function' !== typeCheck) {throw zErrType +'getBattery: '+ typeCheck}
			navigator.getBattery().then((battery) => {
				let data = {}, aTimes = []
				let oItems = {
					charging: 'boolean',
					chargingTime: 'Infinity', // integer seconds, 0 if full | Infinity if discharging
					dischargingTime: 'Infinity', // integer seconds | Infinity if charging 
					level: 'number', // 0.0 to 1
				}
				for (const k of Object.keys(oItems)) {
					let x = battery[k]
					// type check
					let typeCheck = typeFn(x), typeExpected = oItems[k]
					let isTime = 'Time' == k.slice(-4), isTimeCheck = ('number' == typeCheck && isTime)
					if (typeCheck !== typeExpected) {if (!isTimeCheck) {throw zErrType + k +': '+ typeCheck}}
					// validity
					if (isTimeCheck) {
						if (!Number.isInteger(x) || x < 0) {throw zErrInvalid + k +': expected a positive integer: got '+ x}
					} else if ('level' == k) {
						if (x < 0 || x > 1) {throw zErrInvalid + k +': expected 0 to 1: got '+ x}
					}
					if (Infinity == x) (x += '')
					if (isTime) {aTimes.push(x)}
					data[k] = x
				}

				// true, 0, Infinity, 1 == no battery or fully charged | else  == a battery (or tampering)
				// note: *Times are not reliable: change of charging state during a chrome session, we can get 2 x Infinity
				// logic: battery exists if the level is less than 1 || charging is false || 2 x Infinity: this should be enough
				let fpvalue = 'unknown'
				if (!data.charging || data.level < 1 || 'InfinityInfinty' == aTimes.join('')) {fpvalue = true}
				addData(7, METRIC, fpvalue)

				// record object for clicking
				let btn = addButton(7, METRIC +'_reported')
				sDetail[isScope][METRIC +'_reported'] = data
				addDisplay(7, METRIC, fpvalue +' '+ btn + (true == fpvalue ? '' : ' [false or 100% charged]'))
				return resolve()
			}).catch(e => {
				exit(e, zErrLog)
			})
		}
	} catch(e) {
		exit(e, zErrLog)
	}
})

function get_device_integer(METRIC, proxyCheck) {
	// https://webkit.org/b/233381 : webkit is clamped to 4 or 8
		// webkit now randomizes: https://bugzilla.mozilla.org/show_bug.cgi?id=1984333#c8

	// dom.maxHardwareConcurrency : 1958598: FF139+ 128
	let value, data ='', notation = rfp_red, expected = 24
	let isHWC = 'hardwareConcurrency' == METRIC
	try {
		value = isHWC ? navigator[METRIC] : screen[METRIC]
		if (runST) {value += ''} else if (runSL) {addProxyLie(proxyCheck + METRIC)}
		if (!Number.isInteger(value)) {throw zErrType + typeFn(value)}
		if (isBraveSmart && isHWC) {
			log_debug(7, METRIC +'_ignored', value)
			data = 'protected'
			value = 'protected '+ s99 +'('+ value +')'+ sc
		}
	} catch(e) {
		value = e; data = isHWC ? zErrLog : zErrShort
	}
	// 1984333: FF143+ (backported to beta) RFP: 8 if mac else 4 | FPP 4 or 8
	if (isHWC) {expected = 'mac' == isOS ? 8 : 4} // RFP
	if (value == expected) {
		notation = rfp_green
	} else if (isHWC && isFPPFallback) {
		// non-BB: can fail RFP but may match FPP
		// 1984333: FF144+ FPP 4 or 8	
		if (4 == value || 8 == value) {notation = fpp_green}
	}
	addBoth(7, METRIC, value,'', notation, data, isProxyLie(proxyCheck + METRIC))
	return
}

function get_device_memory(METRIC) {
	// https://developer.mozilla.org/en-US/docs/Web/API/Navigator/deviceMemory
	// blink + ladybird only

	let value, data =''
	try {
		value = navigator.deviceMemory
		if (runST) {value += ''} else if (runSI) {value = 6}
		let typeCheck = typeFn(value)
		if ('undefined' == typeCheck) {
			// any engine e.g. disabled by fork or due to sandboxing etc
			value = typeCheck
		} else if (!isBlink && !isLadybird && !isUndefined) {
			// non-blink known engine
			throw zErrInvalid +'expected undefined: got '+ typeCheck
		} else {
			// blink
			if ('number' !== typeCheck) {throw zErrType + typeCheck}
			// https://www.w3.org/TR/device-memory/#sec-device-memory-js-api
				// "While implementations may choose different values, the recommended upper bound
				// is 8GiB and the recommended lower bound is 0.25GiB (or 256MiB)"
			// blink 147+: (approx march 2026) https://chromestatus.com/feature/6330376953921536
			/* Update to a new set of possible values for the Device Memory API:
				- Android: 1, 2, 4, 8
				- Others: 2, 4, 8, 16, 32
				Replacing the old values of 0.25, 0.5, 1, 2, 4, 8 which have grown outdated.
			*/
			let aValid = [0.25, 0.5, 1, 2, 4, 8, 16, 32]
			if (!aValid.includes(value)) {
				throw zErrInvalid +'expected '+ aValid.join(', ') +': got '+ value
			}
			if (isBraveSmart) {
				log_debug(7, METRIC +'_ignored', value)
				data = 'protected'
				value = 'protected '+ s99 +'('+ value +')'+ sc
			}
		}
	} catch(e) {
		value = e; data = zErrLog
	}
	addBoth(7, METRIC, value,'','', data, isProxyLie('Navigator.'+ METRIC))
	return
}

function get_device_posture(METRIC) {
	// https://developer.mozilla.org/en-US/docs/Web/API/Navigator/devicePosture
	// currently blink (132+) only

	let oData = {}, aValid = ['continuous','folder']
	function get_nav(m) {
		let value
		try {
			value = navigator[m]
			if (isWebkit && runST) {value = false} else if (runSI) {value = isBlink ? {} : 'folder'}
			let typeCheck = typeFn(value, true)
			if ('undefined' == typeCheck) {
				// any engine e.g. not implemented yet or disabled by fork or due to sandboxing etc
				value = typeCheck
			} else if (!isBlink) {
				// non-blink
				throw zErrInvalid +'expected undefined: got '+ ('string' == typeCheck ? value : typeCheck)
			} else {
				// blink
				if ('object' !== typeCheck) {throw zErrType +'devicePosture: '+ typeCheck}
				let expected = '[object DevicePosture]'
				if (value+'' !== expected) {throw zErrInvalid +'devicePosture expected '+ expected +': got '+ value+''}
				value = value.type
				typeCheck = typeFn(value)
				if ('string' !== typeCheck) {throw zErrType +'devicePosture.type: '+ typeCheck}
				if (!aValid.includes(value)) {
					throw zErrInvalid +'expected '+ aValid.join(', ') +': got '+ value
				}
			}
		} catch(e) {
			value = zErr; log_error(7, METRIC +'_'+ m, e)
		}
		oData[m] = value; addDisplay(7, METRIC +'_'+ m, value)
	}

	function get_mm(m) {
		let cssvalue = getElementProp(7, '#cssDP', METRIC +'_'+ m +'_css')
		let value = 'undefined'
		try {
			if (runSE) {foo++}
			for (let i=0; i < aValid.length; i++) {
				if (window.matchMedia('('+ m +':'+ aValid[i] +')').matches) {value = aValid[i]; break}
			}
			if (!isWebkit && runSI) {value = 'folder'}
			if (!isBlink && 'undefined' !== value) {
				// non-blink
				throw zErrInvalid +'expected undefined: got '+ value
			}
		} catch(e) {
			value = zErr; log_error(7, METRIC +'_'+ m, e)
		}
		oData[m] = value; addDisplay(7, METRIC +'_'+ m, value)

		// css
		if (zErr !== cssvalue) {
			if (!isWebkit && runSI) {cssvalue = 'folder'}
			if (!isBlink && 'undefined' !== cssvalue) {
				// non-blink
				log_error(7, METRIC +'_'+ m +'_css', zErrInvalid +'expected undefined: got '+ cssvalue)
			}
		}
		oData[m +'_css'] = cssvalue
	}

	// do in alphabetival order
	// note: since this is non-gecko we won't cross check the values match for smarts
	get_mm('device-posture')
	get_nav('devicePosture')
	let hash = mini(oData)
	if ('46f3ec8b' == hash) {oData = 'undefined'; hash = ''} // just return undefined if alll are undefined
	addData(7, METRIC, oData, mini(oData))
	return
}

const get_keyboard = (METRIC) => new Promise(resolve => {
	// https://developer.mozilla.org/en-US/docs/Web/API/Keyboard_API
	// blink only

	// https://wicg.github.io/keyboard-map/
	// https://www.w3.org/TR/uievents-code/#key-alphanumeric-writing-system
	function exit(hash, data='', btn ='') {
		addBoth(7, METRIC, hash, btn,'', data)
		return resolve()
	}
	try {
		let k = navigator.keyboard
		if (runSI) {k = []}
		let typeCheck = typeFn(k)
		if ('undefined' == typeCheck) {
			// any engine e.g. disabled by fork or due to sandboxing etc
			exit(typeCheck)
		} else if (!isBlink) {
			// non-blink
			throw zErrInvalid +'expected undefined: got '+ typeCheck
		} else if ('object' !== typeFn(k, true)) {
			throw zErrType + typeCheck
		} else {
			// blink
			let expected = '[object Keyboard]'
			if (k+'' !== expected) {
				throw zErrInvalid +'expected '+ expected +': got '+ (typeCheck.includes('object') ? k : typeCheck)
			}
			let aKeys = [
				'Backquote','Backslash','Backspace','BracketLeft','BracketRight','Comma','Digit0',
				'Digit1','Digit2','Digit3','Digit4','Digit5','Digit6','Digit7','Digit8','Digit9',
				'Equal','IntlBackslash','IntlRo','IntlYen','KeyA','KeyB','KeyC','KeyD','KeyE','KeyF',
				'KeyG','KeyH','KeyI','KeyJ','KeyK','KeyL','KeyM','KeyN','KeyO','KeyP','KeyQ','KeyR',
				'KeyS','KeyT','KeyU','KeyV','KeyW','KeyX','KeyY','KeyZ','Minus','Period','Quote',
				'Semicolon','Slash'
			]
			k.getLayoutMap().then(keyboardLayoutMap => {
				// check size
				if (keyboardLayoutMap.size > 0) {
					let data = {}
					aKeys.forEach(function(key) {data[key] = keyboardLayoutMap.get(key)})
					exit(mini(data), data, addButton(7, METRIC))
				} else {
					// e.g. vivalid : is it this? https://wicg.github.io/keyboard-map/#permissions-policy
					exit('keyboardLayoutMap.size: 0')
				}
			}).catch(function(err){
				exit(err, zErrLog)
			})
		}
	} catch(e) {
		exit(e, zErrLog)
	}
})

function get_media_constraints(METRIC) {
	// https://developer.mozilla.org/en-US/docs/Web/API/MediaDevices/getSupportedConstraints
	// I doubt this adds any entropy, it's equivalency of engine/version changes
	// but collect it anyway as yet one more piece of the browser object model
	let hash, data ='', btn=''
	try {
		let m = navigator.mediaDevices
		if (undefined !== m) {
			data = []
			const s = m.getSupportedConstraints()
			for (const c of Object.keys(s)) {data.push(c)}
			if (!data.length) {throw zErrInvalid +'none'}
			hash = mini(data); btn = addButton(7, METRIC)
		}
	} catch(e) {
		hash = e; data = zErrLog
	}
	addBoth(7, METRIC, hash, btn,'', data)
}

const get_media_devices = (METRIC) => new Promise(resolve => {
	let t0 = nowFn()

	function set_notation(value ='') {
		// 1528042: FF115+ media.devices.enumerate.legacy.enabled
		let notation =''
		if (isTB) {
			notation = 'undefined' == value ? bb_green : bb_red
		} else {
			notation = '7a2e5d0c' == value ? rfp_green : rfp_red
		}
		return notation
	}

	function analyse(devices) {
		let hash ='none', btn ='', data =''
		try {
			if (runST) {devices = undefined} else if (runSI) {devices = [{}]}
			let typeCheck = typeFn(devices, true)
			if ('array' !== typeCheck) {throw zErrType + typeFn(devices)}
			if (devices.length > 0) {
				// tampered
				let aSplit = (devices +'').split(',')
				let aValid = ['[object InputDeviceInfo]','[object MediaDeviceInfo]']
				for (let i=0; i < aSplit.length; i++) {
					if (!aValid.includes(aSplit[i])) {throw zErrInvalid +'expected '+ aValid.join(', ') +': got '+ aSplit[i]}
				}
				// enumerate
					// don't combine kind, keep order, record length not strings
					// checking length of undefined (fake) will catch an error
				data = []
				devices.forEach(function(d) {
					let kind = d.kind, kindtest = kind.length,
						dLen = d.deviceId.length,
						gLen = d.groupId.length
					data.push([kind, dLen, gLen, d.label.length])
				})
				if (isBraveSmart) {data.sort()}
				hash = mini(data); btn = addButton(7, METRIC, data.length)
			}
		} catch(e) {
			hash = e; data = zErrLog
		}
		addBoth(7, METRIC, hash, btn, set_notation(hash), data, isProxyLie('MediaDevices.enumerateDevices'))
		log_perf(7, METRIC, t0)
		return resolve()
	}

	if (undefined == navigator.mediaDevices) {
		addBoth(7, METRIC, 'undefined','', set_notation('undefined'))
		return resolve()
	}

	if (gLoad && isDevices !== undefined) {
		analyse(isDevices) // warmup success
	} else {
		try {
			let timer = 2000
			if (runSG) {timer = 0} // timed out
			// await devices
			promiseRaceFulfilled({
				promise: navigator.mediaDevices.enumerateDevices(),
				responseType: Array,
				limit: timer // increase race limit for slow system/networks
			}).then(function(devices) {
				if (!devices) {
					addBoth(7, METRIC, zErrTime,'', set_notation(zErrTime), zErrLog) // promise failed
					return resolve()
				} else {
					analyse(devices)
				}
			})
		} catch(e) {
			addBoth(7, METRIC, e,'', set_notation(e+''), zErrLog)
			return resolve()
		}
	}
})

function get_memory(METRIC) {
	// ToDo: investigate https://developer.mozilla.org/en-US/docs/Web/API/Performance/measureUserAgentSpecificMemory

	// https://developer.mozilla.org/en-US/docs/Web/API/Performance/memory
	// blink only and deprecated: jsHeapSizeLimit might be stable, perhaps bucketize it | bytes
	function exit(value, data='') {
		// display only for now
		addDisplay(7, METRIC, (data == '' ? value : data))
		//addBoth(7, METRIC, value,'','', data)
		return
	}

	let value ='undefined', data =''
	try {
		let k = performance.memory
		if (runSI) {k = [1]}
		let typeCheck = typeFn(k)
		if ('undefined' == typeCheck) {
			// any engine e.g. removed by blink (deprecated) or disabled by fork or due to sandboxing etc
			exit(typeCheck)
		} else if (!isBlink && !isUndefined) {
			// non-blink known engine
			throw zErrInvalid +'expected undefined: got '+ typeCheck
		} else {
			// blink
			let expected = '[object MemoryInfo]'
			if (k+'' !== expected) {
				throw zErrInvalid +'expected '+ expected +': got '+ (typeCheck.includes('object') ? k : typeCheck)
			}
			value = k.jsHeapSizeLimit
			if (runST) {value = null}
			typeCheck = typeFn(value)
			if ('number' !== typeCheck) {throw zErrType + typeCheck}
			exit(value)
		}
	} catch(e) {
		exit(zErr, log_error(7, METRIC, e))
	}
}

const get_permissions = (METRIC) => new Promise(resolve => {
	// https://developer.mozilla.org/en-US/docs/Web/API/Permissions_API#permission-aware_apis
	// https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Permissions-Policy#directives
	let tmpData = {}, data = {}, count = 0, state
	let isNotification // Notification.permission
	let aList = [
		// ToDo: see 1536382#c5 where do deviceorientation/devicemotion fit in here
		'accelerometer','accessibility-events','ambient-light-sensor',
		'background-fetch','background-sync','bluetooth',
		'camera','captured-surface-control','clipboard-read','clipboard-write','compute-pressure',
		'device-info','display-capture',
		'gamepad','geolocation','gyroscope',
		'local-fonts','local-network','local-network-access','loopback-network',
		'magnetometer','microphone','midi','midi_sysex',
		'nfc','notifications',
		'payment-handler','persistent-storage','push',
		'screen-wake-lock','speaker','speaker-selection','storage-access',
		'top-level-storage-access',
		'window-management',
		'i-do-not-exist', // test
	]
	aList.sort()
	// https://developer.mozilla.org/en-US/docs/Web/API/PermissionStatus
	// spec: https://w3c.github.io/permissions/#permissions
	let aValid = ['denied','granted','prompt']

	for (let i=0; i < aList.length; i++) {
		let k = aList[i], key = k
		function accrue(k, value) {
			if ('notifications' == k) {isNotification = value}
			count++
			if (undefined ==tmpData[value]) {tmpData[value] = [k]} else {tmpData[value].push(k)}
			if (count == (aList.length)) {exit()}
		}
		try {
			if (runSE) {foo++}
			let isSysex = k.includes('sysex')
			if (isSysex) {key = 'midi'}
			navigator.permissions.query({name: key, sysex: isSysex}).then(function(r) {
				state = r.state
				if (runST) {state = undefined} else if (runSI) {state = 'allowed'}
				// checks
				let typeCheck = typeFn(state)
				if ('string' !== typeCheck) {throw zErrType + typeCheck}
				if (!aValid.includes(state)) {throw zErrInvalid +'expected '+ aValid.join(', ') +': got '+ state}
				accrue(k, state)
			}).catch(err => {
				state = err.name.toLowerCase()
				if (isGecko && 'typeerror' == state) {state = zErr}
				// only log non-standard gecko
				if (isGecko) {
					// TypeError: 'local-network' (value of 'name' member of PermissionDescriptor) is not a valid value for enumeration PermissionName.
					// this is what we expect from unsupported values: e.g. local-network in FF140
					let aExpectedErrs = [
						'TypeError: \''+ key +'\' (value of \'name\' member of PermissionDescriptor) is not a valid value for enumeration PermissionName.',
							// ^ FF
						'TypeError: \'name\' member of PermissionDescriptor \''+ key +'\' is not a valid value for enumeration PermissionName.',
							// seamonkey should we ever let it thru
					]
					let isLogErr = !aExpectedErrs.includes(err +'')
					if (isLogErr) {
						// 2050333
						// TypeError: Permissions.query: 'local-network' (value of...
						// but this is what we get for local-network and loopback-network once it was added - diff is 'Permissions.query: '
						if ('local-network' == k || 'loopback-network' == k) {
							let testErr = 'TypeError: Permissions.query: \''+ k +'\' (value of \'name\' member of '
								+'PermissionDescriptor) is not a valid value for enumeration PermissionName.'
							isLogErr = err+'' !== testErr
						}
					}
					if (isLogErr) {log_error(7, METRIC +'_'+ k, err)}
				}
				accrue(k, state)
			})
		} catch(e) {
			state = e.name.toLowerCase()
			if (isGecko) {log_error(7, METRIC +'_'+ k, e)}
			accrue(k, state)
		}
	}
	function exit() {
		// FF22+: Notification.permission should match notifications
		// note: this seems to return granted on file schema
		let value, k = 'notification'
		try {
			value = window.Notification.permission
			let typeCheck = typeFn(value)
			if ('string' !== typeCheck) {throw zErrType + typeCheck}
		} catch(e) {
			value = e.name.toLowerCase()
			log_error(7, METRIC +'_'+ k, e)
		}
		// add
		if (undefined == tmpData[value]) {tmpData[value] = []}
		tmpData[value].push(k)
		// check match | default = prompt, granted, denied, e.name.toLowerCase() | throw a health failure if mismatched
		let expected = 'prompt' == isNotification ? 'default' : isNotification
		if (expected !== value) {
			let m = METRIC +'_notification_match'
			sDetail[isScope][m] = {'permission': value, 'query': isNotification}
			sDetail[isScope].lookup[m] = 'permission: '+ value +' | query: '+ isNotification
			addDisplay(7, m,'','', addButton('bad', m, "<span class='health'>"+ cross +" match</span>"))
		}
		// sort object: sort arrays so permission delays don't create disorder
		for (const k of Object.keys(tmpData).sort()) {data[k] = tmpData[k].sort()}
		let hash = mini(data)
		// 2033733: FF153+ network.lna.blocking desktop LNA enabled (local-network/loopback-network)
			// TBA16.0.11a tor-browser#44155: enable LNA on Android as defense-in-depth (so therefore it matches desktop)
		let aGood = ['97943d9e'] // isDesktop/isBB
		// 1971290: android meta tracking | 2015496: FF149+ nightly | to be rolled out via nimbus
		if (!isDesktop && !isBB) {aGood.push('2afe1864')} // non BB droid allow both
		let notation = aGood.includes(hash) ? default_green : default_red
		// record
		addBoth(7, METRIC, hash, addButton(7, METRIC), notation, data)
		return resolve()
	}
})

const get_permissions_policy = (METRIC) => new Promise(resolve => {
	// https://developer.mozilla.org/en-US/docs/Web/API/FeaturePolicy/allowsFeature

	// FF65-157 dom.security.featurePolicy.webidl.enabled (default disabled)
	// FF158+ renamed to permissionsPolicy
		// dom.reporting.permissionsPolicy.enabled
		// dom.security.permissionsPolicy.experimental.enabled
		// dom.security.permissionsPolicy.header.enabled
		// dom.security.permissionsPolicy.webidl.enabled

	function exit(hash, data ='', btn ='') {
		addBoth(7, METRIC, hash, btn,'', data)
		return resolve()
	}
	try {
		let f = document.featurePolicy || document.permissionsPolicy
		if (runST) {f = ''} else if (runSI) {f = {}}
		let typeCheck = typeFn(f)
		if ('undefined' == typeCheck) {
			// any engine e.g. disabled by fork or due to sandboxing etc
			exit(typeCheck)
		} else {
			if ('empty object' !== typeCheck) {throw zErrType + typeCheck}
			let expected = ['[object FeaturePolicy]','[object PermissionsPolicy]']
			if (!expected.includes(f+'')) {throw zErrInvalid +'expected '+ expected.join(' or ') +': got '+ f}
			// enumerate: array
			let aList = f.features()
			// gecko: disabling geo or blocking geo requests or both doesn't remove geolocation
				// so the assumption is these have no effect and we should always have a populated array
			typeCheck = typeFn(aList)
			if ('array' !== typeCheck) {throw zErrType +'features(): ' + typeCheck}

			// get properties: maintain order
			let firstItem = aList[0]
			let data = {'allowedFeatures': [],'false': [], 'true': []}
			aList.forEach(function(item){
				let isFirst = item == firstItem
				let key = f.allowsFeature(item)
				if (isFirst) {
					//key = 'banana'
					typeCheck = typeFn(key)
					if ('boolean' !== typeCheck) {throw zErrType +' allowsFeature(): '+ typeCheck}
				}
				data[key].push(item)
			})
			// should be redundant: allowedFeatures should match data['true']
			let aAllowed = []
			try {
				aAllowed = f.allowedFeatures()
				//aAllowed = ''
				typeCheck = typeFn(aAllowed)
				if ('array' !== typeCheck) {throw zErrType +'allowedFeatures(): ' + typeCheck}
				// only add if this differs
				let trueHash = mini(data['true'])
				if (trueHash == mini(aAllowed)) {delete data.allowedFeatures} else {data.allowedFeatures = aAllowed}
			} catch(e) {
				data.allowedFeatures = zErr
				log_error(7, METRIC, e)
			}
			let hash = mini(data), btn = addButton(7, METRIC)
			exit(hash, data, btn)
		}
	} catch(e) {
		exit(e, zErrLog)
	}
})

const get_prompt = (METRIC) => new Promise(resolve => {
	// blink only
		// in a new session, most of these almost always timeout (even at 2000ms + warmup) on the first page-load
		// after which they become stable (assuming no changed from downloading to downloaded)
	// determine how long they take, maybe we can call these early like mediaDevices to prime the API
		// if warmed up it's 5 to 15 ms when not timing out
	// too unstable

	let isDone = false
	if (!isBlink) {exit()}

	function exit() {
		if (!isDone) {
			// results are not guaranteed in order: sort into a new obj
			// detect any timeouts
			isDone = true
			let hash = 'undefined', btn ='', data ='', timeout = 0
			if (isBlink) {
				let aList = ['languagedetector','languagemodel','proofreader',
					'rewriter','summarizer','translator','writer']
				data = {}
				aList.forEach(function(k){
					if (undefined == oData[k]) {
						log_error(7, METRIC +'_'+ k, zErrTime)
						data[k] = zErrTime; timeout++
					} else {
						data[k] = oData[k]
					}
				})
				sDetail[isScope][METRIC] = data // display only so record data
				hash = mini(data); btn = addButton(7, METRIC)
				log_perf(7, METRIC, t0,'', (0 == timeout ? '' : timeout +' timeouts'))
			}
			//addBoth(7, METRIC, hash, btn,'', data)
			addDisplay(7, METRIC, hash, btn) // display only if we can't make this stable
			return resolve()
		}
	}

	// https://developer.mozilla.org/en-US/docs/Web/API/Prompt_API/Using
	// https://developer.chrome.com/docs/ai/prompt-api
		// these are ai and grouped by google under "prompt api", but toggling the flag
		// didn't affect all the APIs - but we'll stick with prompt as the metric name
		// also keep it with permisions/permissionspolicy

	const get_value = (key) => new Promise(resolve => {
		let m = key.toLowerCase()
		function exit(value) {
			oData[m] = value
			return resolve()
		}
		async function getAvailability() {
			let opt = 'translator' == m ? {sourceLanguage: 'en', targetLanguage: 'fr'} : undefined
			await window[key].availability(opt).then(a => {
				if (runSE) {foo++} else if (runST) {a = 42} else if (runSI) {a = 'groot'}
				if (null == a) {
					// summarizer + languagedetector say null can be returned if support cannot
					// be determined || it doesn't say that for languagemodel but lets allow it
					// recording 'null' vs 'TypeError: null' makes no difference to the fingerprint
					exit('null')
				} else {
					let typeCheck = typeFn(a)
					if ('string' !== typeCheck) {throw zErrType + typeCheck}
					let aValid = ['available','downloadable','downloading','unavailable']
					if (!aValid.includes(a)) {throw zErrInvalid +'expected '+ aValid.join(', ') +': got '+ a}
					exit(a)
				}
			}).catch(function(err){
				log_error(7, METRIC +'_'+ m, err)
				exit(zErr)
			})
		}
		if (undefined == window[key]) {
			exit('undefined')
		} else {
			getAvailability()
		}
	})

	// https://developer.mozilla.org/en-US/docs/Web/API/LanguageDetector
	// https://developer.mozilla.org/en-US/docs/Web/API/Summarizer_API
	// https://developer.mozilla.org/en-US/docs/Web/API/Translator
		// ^ blink138+: may be subject to geographical restrictions.
	// https://developer.mozilla.org/en-US/docs/Web/API/LanguageModel
		// blink148+ | may need chrome://flags/ -> #prompt-api

	// summarizer
		// https://datadome.co/threat-research/how-chromes-new-ai-web-apis-enable-hardware-fingerprinting/
		// unavailable: < 4GB of VRAM, < 16GB of RAM, or < 4 CPU cores
		// downloadable or available: 4+ GB of VRAM, or 16+ GB of RAM or more, and 4+ CPU cores

	let t0 = nowFn(), oData = {}
	setTimeout(() => {exit()}, 100) // we warmed up, no amount of time here will help
	Promise.all([
		get_value('LanguageDetector'),
		get_value('LanguageModel'), // never resolves in opera
		get_value('Proofreader'),
		get_value('Rewriter'),
		get_value('Summarizer'), // never resolves in opera
		get_value('Translator'),
		get_value('Writer'),
	]).then(function(){
		exit()
	})

})

function get_screen_isextended(METRIC) {
	// https://developer.mozilla.org/en-US/docs/Web/API/Screen/isExtended
	// currently blink (100+) only

	let value, data =''
	try {
		value = screen.isExtended
		if (runST) {value = 'true'}
		let typeCheck = typeFn(value)
		if ('undefined' == typeCheck) {
			// any engine e.g. disabled by fork or due to sandboxing etc
			value = typeCheck
		} else if (!isBlink && !isUndefined) {
			// non-blink known engine
			throw zErrInvalid +'expected undefined: got '+ typeCheck
		} else {
			// blink
			if ('boolean' !== typeCheck && 'undefined' !== typeCheck) {throw zErrType + typeCheck}
		}
	} catch(e) {
		value = e; data = zErrLog
	}
	addBoth(7, METRIC, value,'','', data)
	return
}

function get_touc_h(METRIC) {
	// note: function name avoids "ouch" to avoid being picked up in window properties
	// the element keys and window properties are redundant but required for health/benign value checks
	// dom.w3c_touch_events.enabled: 0=disabled (macOS) 1=enabled 2=autodetect (linux/win/android)

	function get_maxTouchPoints(m) {
		// https://www.w3.org/TR/pointerevents/#extensions-to-the-navigator-interface
		let value
		// https://bugzilla.mozilla.org/show_bug.cgi?id=1979581#c7
			// we'd still catch the reported value in the error fp
		let aValid = [0,1,2,5,10,20,40,50,256]
		try {
			value = navigator[m]
			if (runST) {value = null} else if (runSI) {value = -5} else if (runSL) {addProxyLie('Navigator.'+ m)}
			let typeCheck = typeFn(value)
			if ('undefined' == typeCheck) {value = typeCheck
			} else if ('number' !== typeCheck) {throw zErrType + typeCheck
			} else if (!Number.isInteger(value) || value < 0) {throw zErrInvalid +'expected +Integer: got '+ value
			} else if (!aValid.includes(value)) {
				// lets not enforce this for now: there's no limitation on values
				//throw zErrInvalid +'expected '+ aValid.join(', ') +': got '+ value
			}
			if (isProxyLie('Navigator.'+ m)) {
				log_known(7, METRIC +'_'+ m, value)
				value = zLIE
			}
		} catch(e) {
			log_error(7, METRIC +'_'+ m, e)
			value = zErr
		}
		data[m] = value
	}

	function get_elements_touch() {
		// gecko: ontouch* only exists in android: desktop blocks these to avoid being identified as mobile
			// and onkly android has createTouch and createTouchList in Document
			// ~0.06ms
		let eList = ['Document','HTMLElement','MathMLElement','SVGElement']
		eList.forEach(function(m){
			let value
			try {
				if (runSE) {foo++}
				let target = window[m]
				let typeCheck = typeFn(target)
				if (runST) {typeCheck = ''}
				if ('undefined' == typeCheck) {
					value = typeCheck
				} else {
					if ('function' !== typeCheck) {throw zErrType + typeCheck}
					let props = Object.getOwnPropertyNames(target.prototype)
					value = props.filter(x => x.includes('ouch'))
					value.sort() // we already capture order in window function properties
					if (0 == value.length) {value = 'none'}
					if (isGecko) {
						// gecko: ontouch* only exists in android: desktop blocks these to avoid being identified as mobile
						let got = 'none' == value ? value : value.join(', ')
						if (!isDesktop) {
							// android
							let expected = ['ontouchcancel','ontouchend','ontouchmove','ontouchstart']
							if ('Document' == m) {expected.push('createTouch','createTouchList'); expected.sort()}
							let minihash = mini(value), miniexpected = mini(expected)
							if (minihash !== miniexpected) {
								throw zErrInvalid +'expected '+ expected.join(', ') +': got '+ got
							}
						} else if ('none' !== value) {
							// desktop
							throw zErrInvalid +'expected none: got '+ got
						}
					}
				}
			} catch(e) {
				log_error(7, METRIC +'_'+ m, e)
				value = zErr
			}
			data[m] = value
		})
	}

	function get_element_touch(m) {
		// domparser: 0.12ms | dom: 0.08 | just use domparser
		let value = []
		try {
			let parser = new DOMParser
			let doc = parser.parseFromString('<a>', "text/html")
			let target = doc.body.firstChild
			//let target = dom.tzpDiv // dom test
			for (const key in target) {if (key.includes('ouch')) {value.push(key)}}
			value.sort() // we already capture order in window properties
			if (0 == value.length) {value = 'none'}
			if (isGecko) {
				let got = 'none' == value ? value : value.join(', ')
				if (!isDesktop) {
					// android
					if ('30ea93d7' !== mini(value)) {
						let expected = ['ontouchcancel','ontouchend','ontouchmove','ontouchstart'] // ordered
						throw zErrInvalid +'expected '+ expected.join(', ') +': got '+ got
					}
				} else if ('none' !== value) {
					// desktop
					throw zErrInvalid +'expected none: got '+ got
				}
			}
		} catch(e) {
			log_error(7, METRIC +'_'+ m, e)
			value = zErr
		}
		data[m] = value
	}

	function get_window_touch(m) {
		// 0.4ms window | 1.2ms iframe
		let value
		try {
			let props = Object.getOwnPropertyNames(window)
			value = props.filter(x => x.includes('ouch'))
			value.sort() // we already capture order in window properties
			if (0 == value.length) {value = 'none'}
			if (isGecko) {
				let expected, got = 'none' == value ? value : value.join(', ')
				if ('mac' == isOS) {
					// ToDo: see 2086846
						// shipping Nov 2026 MacBook Pro M5 is touch capable
					if ('none' !== value) {throw zErrInvalid +'expected none: got '+ got}
				} else if (!isDesktop) {
					// android
					if ('62482a70' !== mini(value)) {
						expected = ['Touch','TouchEvent','TouchList','ontouchcancel','ontouchend','ontouchmove','ontouchstart'] // ordered
						throw zErrInvalid +'expected '+ expected.join(', ') +': got '+ got
					}
				} else {
					// windows/linux: none or ['Touch','TouchEvent','TouchList']
					if ('none' !== value && 'a8d0e340' !== mini(value)) {
						expected = ['Touch','TouchEvent','TouchList']
						throw zErrInvalid +'expected none or '+ expected.join(', ') +': got '+ got
					}
				}
			}
		} catch(e) {
			log_error(7, METRIC +'_'+ m, e)
			value = zErr
		}
		data[m] = value
	}

	let data = {'Document': '', 'HTMLElement': '','MathMLElement': '','SVGElement': '','maxTouchPoints': '','window': ''} // pre-ordered
	let notation = ''
	//get_element_touch('element') // skip this for now since we have HTMLElement (+ Mathml + SVG)
	get_elements_touch()
	get_maxTouchPoints('maxTouchPoints')
	get_window_touch('window')

	let hash = mini(data), btn = addButton(7, METRIC)
	let hash0 ='727b0fac', hash1 ='0eb47178', hash5 ='f492a7f4', hash10 ='5091c020', hashA5 = 'c51b1822'

	/*
		// desktop: note: if maxTouchPoints == 0 windows = 'none'
		{
			"Document": 'none',
			"HTMLElement": 'none',
			"MathMLElement": 'none',
			"SVGElement": 'none',
			"maxTouchPoints": 5,
			"window": ['Touch','TouchEvent','TouchList']
		}
		//android + 5
		{
			"Document": ['createTouch','createTouchList','ontouchcancel','ontouchend','ontouchmove','ontouchstart'],
			"HTMLElement": ['ontouchcancel','ontouchend','ontouchmove','ontouchstart'],
			"MathMLElement": ['ontouchcancel','ontouchend','ontouchmove','ontouchstart'],
			"SVGElement": ['ontouchcancel','ontouchend','ontouchmove','ontouchstart'],
			"maxTouchPoints": 5,
			"window": ['Touch','TouchEvent','TouchList','ontouchcancel','ontouchend','ontouchmove','ontouchstart']
		}
	*/

	// RFP
		// 1957658: FF143+, ESR140.2: 5 android, 10 windows, 0 mac and linux
		// 1991701: FF146+ (and BB15): Re-enable touch on Linux (and remove RFPTarget::PointerId)
		// 2021715: FF150+ 5 on linux
	let rfpHashes = {
		'android': [hashA5],
		'linux': [hash5], // FF150+
		'mac': [hash0],
		'windows': [hash10],
	}
	notation = (undefined !== isOS && rfpHashes[isOS].includes(hash) ? rfp_green : rfp_red)

	// non-BB: fails RFP but may match FPP
	if (isFPPFallback && undefined !== isOS && notation == rfp_red) {
		// FPP: 1977836 FF142: 0 or 1, everything else as 5 | 1978414: ship touch points
		let fppHashes = {
			'android': [hashA5],
			'mac': [hash0],
			'linux': [hash0, hash5], // FF150+: 2020170: linux wayland can now report 5
			'windows': [hash0, hash1, hash5],
		}
		if (fppHashes[isOS].includes(hash)) {notation = fpp_green}
	}

	addBoth(7, METRIC, hash, btn, notation, data)
	return
}

const outputDevices = () => new Promise(resolve => {
	if (gRun && sectionIgnore.includes('devices')) {return resolve()}

	Promise.all([
		get_media_devices('mediaDevices'),
		get_media_constraints('mediaDevices_constraints'),
		get_touc_h('touch'),
		get_device_integer('pixelDepth','Screen.'),
		get_device_integer('colorDepth','Screen.'),
		get_device_integer('hardwareConcurrency','Navigator.'),
		get_permissions('permissions'),
		get_permissions_policy('permissionsPolicy'),
		// blink + ladybird
		get_device_memory('deviceMemory'),
		// blink (or undefined engine) only
		get_battery('battery'),
		get_device_posture('devicePosture'),
		get_keyboard('keyboard'),
		get_memory('memory'),
		get_screen_isextended('screen_isextended'),
		get_prompt('prompt'),
	]).then(function(){
		return resolve()
	})
})

countJS(7)
