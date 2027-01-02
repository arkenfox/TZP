'use strict';

let mediaList = {}

function set_mediaList() {
	let v = "video/", a = "audio/"
	// ToDo: add wmf: e.g. 1806552
	let aList = [
		//'application/fake',
		'application/ogg',
		a+'aac',
		a+'flac',
		a+'matroska',
		a+'mp3',
		a+'mp4',
		a+'mp4; codecs=',
		a+'mp4; codecs=""',
		a+'mp4; codecs="flac"',
		a+'mp4; codecs="mp3"',
		a+'mp4; codecs="mp4a.40.2"',
		a+'mp4; codecs="mp4a.40.29"',
		a+'mp4; codecs="mp4a.40.42"', // FF143+ 1711882 - removed FF144+ 1989946
		a+'mp4; codecs="mp4a.40.5"',
		a+'mp4; codecs="mp4a.67"',
		a+'mp4; codecs="opus"',
		//a+'mp4; codecs=\'\'',
		a+'mpeg',
		a+'mpeg; codecs="mp3"',
		a+'ogg; codecs="flac"',
		a+'ogg; codecs="opus"',
		a+'ogg; codecs="vorbis"',
		a+'wav',a+'wav; codecs="1"',
		a+'wave',a+'wave; codecs="1"',
		a+'webm',
		a+'webm; codecs="opus"',
		a+'webm; codecs="vorbis"',
		a+'x-aac',
		a+'x-flac',
		a+'x-matroska',
		a+'x-m4a',
		a+'x-pn-wav',a+'x-pn-wav; codecs="1"',
		a+'x-wav',a+'x-wav; codecs="1"',
	]
	let vList = [
		'application/ogg',
		v+'3gpp',
		v+'matroska',
		v+'matroska; codecs="av1"',
		v+'matroska; codecs="avc1.58000a"',
		v+'matroska; codecs="avc1.6e000a"',
		v+'matroska; codecs="avc1.64003E"',
		v+'matroska; codecs="avc1.7a000a"',
		v+'matroska; codecs="avc1.f4000a"',
		v+'matroska; codecs="hvc1.1.6.L186.B0"',
		v+'matroska; codecs="hvc1.1.6.L93.B0"',
		v+'matroska; codecs="hev1.1.6.L186.B0"',
		v+'matroska; codecs="hev1.1.6.L93.B0"',
		v+'matroska; codecs="vp8"',
		v+'matroska; codecs="vp9"',
		v+'mp4',
		v+'mp4; codecs=',
		v+'mp4; codecs=""',
		v+'mp4; codecs="av01.0.08M.08"', // 8bit
		v+'mp4; codecs="av01.0.00M.10"', // 10bit
		v+'mp4; codecs="av01.0.00M.12"', // 12bit
		v+'mp4; codecs="av01.2.31H.12"',
		v+'mp4; codecs="avc1"',
		v+'mp4; codecs="avc1.58000a"', // extended
		v+'mp4; codecs="avc1.6e000a"', // high 10
		v+'mp4; codecs="avc1.64003E"',
		v+'mp4; codecs="avc1.7a000a"', // high 4:2:2
		v+'mp4; codecs="avc1.f4000a"', // high 4:4:4
		v+'mp4; codecs="avc3"',
		v+'mp4; codecs="avc3.64003E"',
		v+'mp4; codecs="flac"',
		v+'mp4; codecs="hev1.1.6.L186.B0"',
			//v+'mp4; codecs="hev1.1.6.L186.B0, mp4a.40.2"',
		v+'mp4; codecs="hev1.1.6.L93.B0"', // 1853448
		v+'mp4; codecs="hev1.2.4.L120.B0"',
		v+'mp4; codecs="hvc1.1.6.L186.B0"',
		v+'mp4; codecs="hvc1.1.6.L93.B0"',
		v+'mp4; codecs="hvc1.2.4.L120.B0"',
		v+'mp4; codecs="opus"',
		v+'mp4; codecs="vp09.00.10.08"',
		v+'mp4; codecs="vp9"',
		//v+'mp4; codecs=\'\'',
		v+'quicktime',
		v+'webm',
		v+'webm; codecs="av01"',
		v+'webm; codecs="av1"',
		v+'webm; codecs="vorbis"',
		v+'webm; codecs="vp8"',
		v+'webm; codecs="vp8, opus"',
		v+'webm; codecs="vp8, vorbis"',
		v+'webm; codecs="vp9"',
		v+'webm; codecs="vp9, opus"',
		v+'webm; codecs="vp9, vorbis"',
		v+'x-m4v',
		v+'x-matroska', // 1986058 FF144+
		v+'x-matroska; codecs="av1"',
		v+'x-matroska; codecs="av1, opus"',
		v+'x-matroska; codecs="avc1.58000a"',
		v+'x-matroska; codecs="avc1.6e000a"',
		v+'x-matroska; codecs="avc1.64003E"',
			//v+'x-matroska; codecs="avc1.64003E, opus"',
		v+'x-matroska; codecs="avc1.7a000a"',
		v+'x-matroska; codecs="avc1.f4000a"',
		v+'x-matroska; codecs="hvc1.1.6.L186.B0"',
		v+'x-matroska; codecs="hvc1.1.6.L93.B0"',
		v+'x-matroska; codecs="hev1.1.6.L186.B0"',
		v+'x-matroska; codecs="hev1.1.6.L93.B0"',
		v+'x-matroska; codecs="vp8"',
		v+'x-matroska; codecs="vp9"',
		// theora support: FF126 1860492 prep + FF130 1890370 remove
		/*
		v+1'ogg', v+'ogg; codecs="flac"', v+'ogg; codecs="opus"', v+'ogg; codecs="theora"',
		v+'ogg; codecs="theora, flac"', v+'ogg; codecs="theora, speex"', v+'ogg; codecs="theora, vorbis"',
		*/
	]
	// add and record fakes
		// we use default 5 for length to ensure we don't randomly duplicate a real codec/mime name
	mediaList['fake'] = {
		'audio': ['application/'+ rnd_word(), a + rnd_word(), a+'mp4; codecs="'+ rnd_word() +'"'],
		'video': ['application/'+ rnd_word(), v + rnd_word(), v+'mp4; codecs="'+ rnd_word() +'"', v+'webm; codecs="'+ rnd_word() +'"']
	}
	for (const k of Object.keys(mediaList.fake)) {
		let aFake = mediaList.fake[k]
		aFake.forEach(function(item){if ('audio' == k) {aList.push(item)} else {vList.push(item)}})
	}
	mediaList['audio'] = aList.sort()
	mediaList['video'] = vList.sort()
	let mediaBtn = addButton(13, 'audio_codecs', aList.length +' audio', 'btnc', 'lists')
		+ addButton(13, 'video_codecs', vList.length +' video', 'btnc', 'lists')
	addDisplay(13, 'mediaBtn', mediaBtn)
}

function get_autoplay(METRIC) {
	// https://developer.mozilla.org/en-US/docs/Web/API/Navigator/getAutoplayPolicy
	// a check on a specific element is more reliable (though it doesn't matter on page load)

	// cached from page load
	let value, data ='', notation = isDesktop ? default_red : ''
	if (undefined == isAutoPlayError) {
		value = isAutoPlay
		if (isDesktop) {
			if ('5be5c665' == mini(isAutoPlay)) {notation = default_green}
		} else {
			// this is inconsistent/unstable on android but seems fine on desktop
			// https://developer.mozilla.org/en-US/docs/Web/Security/Defenses/User_activation#sticky_activation
			// may also be influenced by DoNotDisturb
			value = zNA + s99 +' ('+ value +')'+ sc; data = zNA
		}
	} else {
		value = isAutoPlayError; data = isAutoPlay
	}
	addBoth(13, METRIC, value,'', notation, data)

	// user: not part of FP; don't record errors etc
	const METRICuser = METRIC +'_user'
	if (gLoad || 'undefined' == isAutoPlay) {
		addDisplay(13, METRICuser, zNA)
		return
	}
	try {
		let atest, mtest
		let ares = navigator.getAutoplayPolicy('audiocontext')
		try {atest = navigator.getAutoplayPolicy(dom.tzpAudio)} catch(e) {atest = zErr}
		let mres = navigator.getAutoplayPolicy('mediaelement')
		try {mtest = navigator.getAutoplayPolicy(dom.tzpVideo)} catch(e) {mtest = zErr}
		let display = (ares === atest ? ares : ares +', '+ atest) +' | '+ (mres === mtest ? mres : mres +', '+ mtest)
		addDisplay(13, METRICuser, display)
	} catch(e) {
		addDisplay(13, METRICuser, (e+'').slice(0,47) +'...')
	}
	return
}

function get_capabilities_rfc(type) {
	// https://developer.mozilla.org/en-US/docs/Web/API/RTCCodecStats/sdpFmtpLine
	// https://w3c.github.io/webrtc-stats/#dom-rtccodecstats-sdpfmtpline
	// https://datatracker.ietf.org/doc/html/rfc7587
	const METRIC = type +'_getCapabilities_rtc'
	let hash, data = '', btn ='', notation = isTB ? bb_red : ''
	try {
		if (runSE) {foo++}
		let receiver = window.RTCRtpReceiver
		if (runST) {receiver = []}
		let typeCheck = typeFn(receiver)
		if ('undefined' == typeCheck) {
			hash = typeCheck
			if (isTB) {notation = bb_green}
		} else if ('function' !== typeCheck) {
			throw zErrType + typeCheck
		} else {
			data = receiver.getCapabilities(type)
			if (runSI) {data = null}
			typeCheck = typeFn(data)
			if ('object' !== typeCheck) {throw zErrInvalid +'expected object: got '+ typeCheck}
			hash = mini(data); btn = addButton(13, METRIC)
		}
	} catch(e) {
		hash = e; data = zErrLog
	}
	addBoth(13, METRIC, hash, btn, notation, data)
	return
}

function get_codecs(type) {
	// https://privacycheck.sec.lrz.de/active/fp_cpt/fp_can_play_type.html
	// https://cconcolato.github.io/media-mime-support/
	let t0 = nowFn()
	const metricC = type +'_canPlayType', metricT = type +'_isTypeSupported'
	let list = mediaList[type], countMax = list.length, aFake

	// canPlayType
	function get_canPlay() {
		let hash, data = {'maybe': [],'probably': []}, btn='', isLies = false, hasFake = false
		try {
			list.forEach(function(item) {
				let tmp = item.replace(type +'\/','') // strip 'video/','audio/'
				let value = obj.canPlayType(item)
				if (runST) {value = 'audio' == type ? undefined : '  '}
				let typeCheck = typeFn(value)
				if ('string' !== typeCheck && 'empty string' !== typeCheck) {throw zErrType + typeCheck}
				if ('maybe' === value || 'probably' === value) {
					data[value].push(tmp)
					if (aFake.includes(item)) {hasFake = true}
				} else if (runSL) {
					if (aFake.includes(item)) {
						if (item.includes('codecs')) {data.probably.push(tmp)} else {data.maybe.push(tmp)}
						hasFake = true
					}
				}
			})
			// tests
			//data = {'maybe': [], 'probably': []} // none
			//data = {'maybe': [], 'probably': mediaList[type]} // all
			//data.maybe = [] // one empty
			// counts
			let countMaybe = data.maybe.length,
				countProbably = data.probably.length,
				countTotal = countMaybe + countProbably
			// lies
			if (0 == countTotal || countMax == countTotal) {
				// can't be none, all
				hash = (0 == countTotal ? 'none' : 'all'); data = ''; isLies = true
			} else {
				data.maybe.sort() // we removed leading audio/ and video/, so do a final sort
				data.probably.sort()
				if (hasFake) {
					// can't have fake
					isLies = true
				} else if (0 == countMaybe || 0 == countProbably) {
					// either is empty
					isLies = true
				}
				if (!isLies) {
					// probably: should only include "codecs="something""
					data['probably'].forEach(function(item) {
						if (!item.includes("codecs=\"")) {isLies = true}
					})
				}
				if (!isLies) {
					// maybe: shouldn't include "codecs="something"" (i.e it has "mp4; codecs=","mp4; codecs=\"\"")
					data['maybe'].forEach(function(item) {
						if (item.includes("codecs=\"")) {
							if (item !== "mp4; codecs=\"\"") {isLies = true}
						}
					})
				}
				hash = mini(data), btn = addButton(13, metricC, countMaybe +'/' + countProbably)
			}
		} catch(e) {
			hash = e; data = zErrLog
		}
		addBoth(13, metricC, hash, btn, '', data, isLies)
		return
	}

	// isTypeSupported
	function get_isType() {
		let hash, data = {'MediaRecorder': [],'MediaSource': []}, btn='', isLies = false, hasFakeR = false, hasFakeS = false
		try {
			if ('undefined' == typeof MediaRecorder && 'undefined' == typeof MediaSource) {
				addBoth(13, metricT, 'undefined')
				return
			}
			let canRecord = true, canSource = true
			list.forEach(function(item) {
				let tmp = item.replace(type +'\/','') // strip 'video/','audio/'
				if (canRecord) {
					try {
						let value = MediaRecorder.isTypeSupported(item)
						if (runST) {value = type == 'audio' ? undefined : ''}
						let typeCheck = typeFn(value)
						if ('boolean' !== typeCheck) {throw zErrType + typeCheck}
						if (value) {
							data.MediaRecorder.push(tmp)
							if (aFake.includes(item)) {hasFakeR = true}
						} else if (runSL) {
							if (aFake.includes(item)) {
								data.MediaRecorder.push(tmp)
								hasFakeR = true
							}
						}
						//foo++
					} catch(e) {
						hasFakeR = false
						canRecord = false // stop testing
						data.MediaRecorder = zErr // replace data
						log_error(13, metricT +"_MediaRecorder", e) // log error
					}
				}
				if (canSource) {
					try {
						let value = MediaSource.isTypeSupported(item)
						if (runST) {value = type == 'audio' ? 1 : null}
						let typeCheck = typeFn(value)
						if ('boolean' !== typeCheck) {throw zErrType + typeCheck}
						if (value) {
							data.MediaSource.push(tmp)
							if (aFake.includes(item)) {hasFakeS = true}
						} else if (runSL) {
							if (aFake.includes(item)) {
								data.MediaSource.push(tmp)
								hasFakeS = true
							}
						}
						//foo++
					} catch(e) {
						hasFakeS = false
						canSource = false; data.MediaSource = zErr; log_error(13, metricT +"_MediaSource", e)
					}
				}
			})
			// both errors?
			if (!canRecord && !canSource) {
				hash = zErr; data = ''
			} else {
				// test
				//data = {'MediaRecorder': [],'MediaSource': []}
				//data.MediaRecorder = []; hasFakeR = false
				//data.MediaSource = []; hasFakeS = false
				// counts for display
				let countRecord = canRecord ? data.MediaRecorder.length : zErr,
					countSource = canSource ? data.MediaSource.length: zErr
				// lies
				if (0 == countRecord && 0 == countSource) {
					hash = 'none'; data = ''; isLies = true
				} else {
					if (canRecord) {data.MediaRecorder.sort()} // we removed leading audio/ and video/, so do a final sort
					if (canSource) {data.MediaSource.sort()}
					if (0 !== (hasFakeR + hasFakeS)) {
						// can't have fake: note each fake was set as false if we errored
						isLies = true
					} else if (canRecord && 0 == countRecord || canSource && 0 == countSource) {
						// either is empty and not an error
						isLies = true
					}
					hash = mini(data), btn = addButton(13, metricT, countRecord +'/' + countSource)
				}
			}
		} catch(e) {
			log_error(13, metricT, e); hash = zErr; data = ''
		}
		addBoth(13, metricT, hash, btn, '', data, isLies)
		return
	}

	try {
		if (runSE) {foo++}
		var obj = document.createElement(type)
		aFake = mediaList.fake[type]
		Promise.all([
			get_canPlay(),
			get_isType(),
		]).then(function(){
			log_perf(13, type, t0)
			return
		})
	} catch(e) {
		addBoth(13, metricC, e, '', '', zErrLog)
		log_error(13, metricT, e)
		addBoth(13, metricT, zErr)
		return
	}
}

const get_eme = (METRIC) => new Promise(resolve => {
	/*
	https://w3c.github.io/encrypted-media/#common-key-systems
	gecko only supports
		'org.w3.clearkey'
		'com.widevine.alpha'
	other
		'com.microsoft.playready',
		'com.youtube.playready',
		'webkit-org.w3.clearkey',
		'com.adobe.primetime',
		'com.adobe.access',
		'com.apple.fairplay'
	note: media.gmp-gmpopenh264.enabled = no effect even after a restart
	note: 1706121 FF128+ fixed PB mode
	*/
	/* widevine gecko issues
		triggers DRM prompt if disabled
			^ error is "NotSupportedError: EME has been preffed off"
			^ this eats viewport/inner pixels
		on android it can hold up the result and we end up with eme == timeout
			^ if rerun/no-timeout we get
			" error is: NotSupportedError: The application embedding this user agent has blocked MediaKeySystemAccess"
		on android since at least FF153 DRM in PB mode is always prompted
	*/

	let config, aErrs = [], notation = isBB ? bb_red : default_red
	// timeout: nothing we can do to speed this up: first session call takes ages to get
		// requestMediaKeySystemAccess out of bed and into some work boots | very cold on blink
		// once warmed-up/cached it's 3 or 4 ms
	// blink shouldn't timeout, we just need lots of time to ensure we get the results
	// gecko we need to catch DRM prompts
	let timeout = isBlink ? 4000 : (isDesktop ? 1000 : 2000)
	if (!gLoad) {timeout = 100}
	const get_eme_item = (key, item) => new Promise(resolve => {
		// skip: widevine due to permission prompts
			// notes: android (PBM has a temp prompt) | LW added it to normal mode
			// only these prompts should cause a timeout | it also means widevine+prompt is not super stable
		// note: mediaCapabilities.decodingInfo also causes the permission prompt if present and blocks the promise
		// note: BB is going to block prompts
		if (isGecko && !isBB && !isDesktop || isSkipWidevine) {
			if ('widevine' == key) {
				notation = ''
				return resolve('skip')
			}
		}
		// catch timeouts
		let isFound = false
		setTimeout(function() {
			if (!isFound) {
				isFound = true
				return resolve([key, item, zErrTime])
			}
		}, timeout)
		// get value
		navigator.requestMediaKeySystemAccess(item, [config]).then((result) => {
			let typeCheck = typeFn(result)
			if ('empty object' !== typeCheck) {throw zErrType + typeCheck}
			let expected = '[object MediaKeySystemAccess]'
			if (result +'' !== expected) {throw zErrInvalid +'expected '+ expected +': got '+ result}
			isFound = true
			return resolve([key, item, true])
		}).catch(function(e){
			let value = zErr; isFound = true
			// suppress expected _unsupported_ errors
				// ToDo: check safari
			let aCheck = []
			if (isGecko) {
				// default gecko is clearkey and widewine enabled | errors vary
					// clearkey: BB NotSupportedError: CDM is not installed
					// winevine: BB NotSupportedError: EME has been preffed off
					// winevine: FF NotSupportedError: Widevine EME disabled
				aCheck.push('NotSupportedError: Key system is unsupported') // default unsupported
			} else if (isBlink) {
				aCheck.push('NotSupportedError: Unsupported keySystem or supportedConfigurations.')
			} else if (isLadybird) {
				aCheck.push('NotSupportedError: Unsupported key system')
			}
			// errors: item names are unique, we don't need the key
			if (aCheck.includes(e+'')) {value = false
			} else {
				aErrs.push(e+'')
				log_error(13, METRIC +'_'+ item, e)
			}
			return resolve([key, item, value])
		})
	})

	try {
		if (runSE) {foo++}
		let request = window.navigator.requestMediaKeySystemAccess
		if (runST) {request = ''}
		let typeCheck = typeFn(request)
		if ('undefined' == typeCheck) {
			addBoth(13, METRIC, typeCheck, '', notation)
			return resolve()
		} else if ('function' !== typeCheck) {
			throw zErrType +'requestMediaKeySystemAccess: ' + typeCheck
		} else {
			config = {
				initDataTypes: ['keyids', 'webm'],
				audioCapabilities: [{contentType: 'audio/webm; codecs="opus"'}],
			}
			Promise.all([
				// in sorted order
				get_eme_item('clearkey','org.w3.clearkey'),
				get_eme_item('clearkey','webkit-org.w3.clearkey'),
				get_eme_item('fairplay','com.apple.fairplay'),
				get_eme_item('playready','com.microsoft.playready'),
				get_eme_item('playready','com.youtube.playready'),
				get_eme_item('primetime','com.adobe.access'),
				get_eme_item('primetime','com.adobe.primetime'),
				get_eme_item('tzptime','i.dont.exist'),
				get_eme_item('widevine','com.widevine.alpha'),
			]).then(function(res){
				//console.log(res)
				let data = {}
				res.forEach(function(array){
					if ('skip' !== array ) {
						let key = array[0], item = array[1], value = array[2]
						if (undefined == data[key]) {data[key] = {}}
						data[key][item] = value
					}
				})
				let hash = mini(data), btn = addButton(13, METRIC)
				if ('' !== notation) {
					if (isBB) {
						aErrs.sort()
						// correct hash _and_ correct errors
						if ('cc7705b5' == hash && 'e2c1d62e' == mini(aErrs)) {notation = bb_green} // desktop + android
					} else {
						if ('59aec911' == hash) {notation = default_green}
					}
				}
				addBoth(13, METRIC, hash, btn, notation, data)
				return resolve()
			})
		}
	} catch(e) {
		addBoth(13, METRIC, e,'', notation, zErrLog)
		return resolve()
	}
})

function get_image_support(METRIC) {
	// https://developer.mozilla.org/en-US/docs/Web/API/ImageDecoder/isTypeSupported_static
	// FF133+ dom.media.webcodecs.image-decoder.enabled

	// this is disabled by RFP due to ImageDecoder.decode() -https://developer.mozilla.org/en-US/docs/Web/API/ImageDecoder/decode
		// no need to notate: we'll use this elsewhere but it will also show in window properties
	if (undefined == window.ImageDecoder || 'function' !== typeof ImageDecoder.isTypeSupported) {
		addBoth(13, METRIC, 'undefined')
		return
	}
	let aTypes = [
		'apng','avif','bmp','gif','jpeg','jxl','png','webp', // FF|Chrome
			// ^ note image.jxl.enabled: also see 1966024
		'x-jpeg-pdf','x-icon','vnd.microsoft.icon', // ToDo: I wonder if vnd.microsoft.icon is windows only
		'x-ms-clipboard-bmp', // FF163 or lower
	]
	let rnd = rnd_string()
	aTypes.push(rnd)
	aTypes.sort()
	let data = [], counter = 0, max = aTypes.length
	function exit() {
		if (runSL) {data = []}
		if (data.length) {
			let isLies = data.includes(rnd)
			addBoth(13, METRIC, mini(data), addButton(13, METRIC, data.length +'/'+ max),'', data, isLies)
			return
		} else {
			addBoth(13, METRIC, 'none','','','', true)
			return
		}
	}
	aTypes.forEach(async function(mediatype){
		try {
			let value = await ImageDecoder.isTypeSupported('image/'+ mediatype)
			if (true === value) {data.push(mediatype)}
			counter++
			if (counter == max) {exit()}
		} catch(e) {
			counter++
			if (counter == max) {exit()}
		}
	})
}

function get_preload_media(METRIC) {
	// FF142+/ESR140: 1972600 | also see 1969210
	// ToDo: I don't think this test is sufficient, we need some actual media
	let value, data = '', notation = rfp_red
	try {
		value = dom.tzpAudio.preload
		if (runST) {value = 99} else if (runSI) {value = 'banana'}
		if ('string' !== typeFn(value, true)) {throw zErrType + typeFn(value)}
		if ('' == value) {value = typeFn(value)}
		let aValid = ['auto','metadata','none'] // 'empty string' dropped FF140 929890
		if (!aValid.includes(value)) {aValid.sort(); throw zErrInvalid +'expected '+ aValid.join(', ') +': got '+ value}
		if ('auto' == value) {notation = rfp_green}
	} catch(e) {
		value = e; data = zErrLog
	}
	addBoth(13, METRIC, value,'', notation, data)
	return
}

const outputMedia = () => new Promise(resolve => {
	if (gLoad) {set_mediaList()}
	if (gRun && sectionIgnore.includes('codecs')) {return resolve()}

	if (gRun) {
		addDetail('audio_codecs', mediaList['audio'], 'lists')
		addDetail('video_codecs', mediaList['video'], 'lists')
	}
	Promise.all([
		get_eme('eme'),
		get_codecs('audio'),
		get_codecs('video'),
		get_image_support('image_isTypeSupported'),
		get_preload_media('preload_htmlmediaelement'),
		get_autoplay('getAutoplayPolicy'),
		get_capabilities_rfc('audio'),
		get_capabilities_rfc('video'),
	]).then(function(res){
		return resolve()
	})
})

countJS(13)
