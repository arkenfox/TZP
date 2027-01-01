'use strict';

function check_canvas_info(dataname, testNo, hash) {
	// return if cached
	if (undefined !== oCanvasInfo.cache.info[hash]) {
		//console.log(dataname, testNo, 'cached')
		return oCanvasInfo.cache.info[hash]
	}

	// return skip if no tampering
	let lookupname = 'drawn' + (dataname.includes('solid') ? '_solid' : '')
	let expectedhash = oCanvasInfo[lookupname +'_hash']
	if (expectedhash == hash) {
		//console.log(dataname, testNo, 'no tampering')
		return 'skip'
	}

	// otherwise return true/false if it matches RFP
	//console.log(dataname, testNo, 'analysis')
	let dataDrawn = oCanvasInfo[lookupname]
	let data = oCanvasInfo['rnd_results'][dataname][testNo]

	// run2 otherwise return if RFP-like and create strings
	let aDrawn = [], aRead = [], indexChanged = []
	let oShift = {'r': [], 'g': [], 'b': [], 'a': []}
	let pixelcount = oCanvasInfo.pixelcount, altP = 0

	let sSolid = new Set()
	for (let x=0; x < pixelcount; x++) {
		let k = x * 4
		aDrawn = dataDrawn.slice(k, k+4)
		aRead = data.slice(k, k+4)
		sSolid.add(aRead.join())
		if (aDrawn.join() !== aRead.join()) { // pixels
			altP++
			indexChanged.push(k)
		}
		if (aDrawn[0] !== aRead[0]) {oShift.r.push(aDrawn[0] - aRead[0])} // channels
		if (aDrawn[1] !== aRead[1]) {oShift.g.push(aDrawn[1] - aRead[1])}
		if (aDrawn[2] !== aRead[2]) {oShift.b.push(aDrawn[2] - aRead[2])}
		if (aDrawn[3] !== aRead[3]) {oShift.a.push(aDrawn[3] - aRead[3])}
	}

	// isSolid
	let isSolid = 1 == sSolid.size
	let isSolidColor = ''
	if (isSolid) {
		let aSolid = Array.from(sSolid)
		isSolidColor = aSolid[0]
		if ('255,255,255,255' == isSolidColor) {isSolidColor = 'white'
		} else if ('0,0,0,255'== isSolidColor) {isSolidColor = 'black'
		}
	}
	// stealth check: anything in changed not in font
		// to test stealth change canvas blocker to input = protected part of canmvas API
	let indexFont = oCanvasInfo.draw_font
	let aNotInFonts = indexChanged.filter(x => !indexFont.includes(x))
	let isFontStealth = aNotInFonts.length == 0

	// noise FP
	let strFP ='', aNote = []
	let isPercentage = Math.floor((altP / pixelcount) * 100)
	aNote.push('p'+ isPercentage)
	let altR = oShift.r.length, altG = oShift.g.length, altB = oShift.b.length, altA = oShift.a.length
	if (altR > 0) {strFP += 'r'; aNote.push('r'+ Math.floor((altR / pixelcount) * 100))}
	if (altG > 0) {strFP += 'g'; aNote.push('g'+ Math.floor((altG / pixelcount) * 100))}
	if (altB > 0) {strFP += 'b'; aNote.push('b'+ Math.floor((altB / pixelcount) * 100))}
	if (altA > 0) {strFP += 'a'; aNote.push('a'+ Math.floor((altA / pixelcount) * 100))}
	// FP data
		// stability: report 1 or 2 channels as a number
		// e.g. helium does this with a single channel to solids and it's random
		// everytime I have seen less than rgb, it's always been random channels
	let isAlpha = strFP.includes('a')
	let rgbCount = strFP.replace('a','').length
	if (rgbCount < 3) {
		strFP = rgbCount +' channel' + (rgbCount > 1 ? 's' : '') + (isAlpha ? ' + alpha' : '')
	}
	// fp is the string used in the metric | notation can be more descriptive
	let aFP = [], aNotation = []
	aFP.push(strFP) // even a solid can alter e.g. alpha, so we want to catch that

	if (!isSolid) {
		// note: isSolid e.g. canvas blocker returning white
		// - channel percentages: see percentage
		// - percentage: is always 100% (unless we fluked a white or black or same color pixel as the solid color)
		// - movement: is not shifting, it's pre-determined

		// 1. channels
		aNotation.push(aNote.join(' '))

		// 2. bucketize percentage
		// RFP doesn't matter (we only record 'RFP') but it's like 99 to 100
		// > 66
			// brave tests: is 75,82,78,78,71,82,75,73,73,73,75,82,79,72 ... 64,64
			// canvas blocker tests: 87,90,85,87,89,89,88,85,89,91,86,88
			// helium: 93,89,94,96,97,97,95,92,96,98
		// < 33
			// helium solid: 30,30,25,25,25,25,25,17,25,30,17,
			// cb + stealth: 8,10,11
		if (isPercentage > 60) {isPercentage = 'high'
		} else if (isPercentage < 33) {isPercentage = 'low'
		} else {isPercentage = 'medium'}
		aFP.push('pixel % '+ isPercentage)

		// 3. subtleness/movement
		let isMovement = ''
		let sum = 0, altered = 0, max = 0, min = 255
		for (const k of Object.keys(oShift)) {
			altered += oShift[k].length
			oShift[k].forEach(function(x){
				let a = Math.abs(x)
				if (a > max) {max = a}
				if (a < min) {min = a}
				sum += a
			})
		}
		let avg = (Math.floor((sum/altered) * 10))/10 
		// RFP: not used if RFP because RFP is pre-determined
			// because both src and spoof are random, results (e.g. min, max etc) can vary a lot
			// <20 to >190 | range >200 | average >65
		// tests
			// 1 - 1 | 0 | average 1   = min = CB, brave, helium solid
			// 1 - 2 | 1 | average 1.5 = helium
		// bucketize: min (lowest possible), low, high, chaotic
			// except min, determine this on avg
		if (1 == min && 1 == max) {isMovement = 'min' // avg will be 1 and range will be 0
		} else if (avg < 10) {isMovement = 'low'
		} else if (avg < 50) {isMovement = 'high'
		} else {isMovement = 'chaotic'}
		aFP.push(isMovement +' movement')
		aNotation.push(Math.floor(avg))
		/*
		if ('min' !== isMovement) {
			console.log(dataname, min, '-', max, '| range: ', max-min, '| average', avg, '['+ sum +'/'+ altered +']')
		}
		*/
	}
	if (isFontStealth) {
		aFP.push('stealth')
		aNotation.push('stealth')
	}
	if (isSolid) {
		// fp return solid, white or black
		aFP.push(isSolidColor.includes(',') ? 'solid' : isSolidColor)
		aNotation.push('solid '+ isSolidColor)
	}
	let isFP = aFP.join(' | ')
	let	isNotation = '['+ aNotation.join(' ') +']'

	// RFP match
	let matchRFP = !isFontStealth // can't be RFP if stealth
	if (isGecko) {
		// rgb: ran 100k tests: lowest 124/128: allow 8 collsions
			// with a solid, collisions are amplified: 112/128 seems to be the lowest given the pattern repeats
		let maxCollisions = dataname.includes('solid') ? 24 : 8
		// pixels: allow 4 collisions
		if (altP < (pixelcount - 4)) {matchRFP = false
		} else if (altR < (pixelcount - maxCollisions)) {matchRFP = false
		} else if (altG < (pixelcount - maxCollisions)) {matchRFP = false
		} else if (altB < (pixelcount - maxCollisions)) {matchRFP = false
		} else if ((altA / pixelcount) < .66) {
			// alpha: not randomized: higher collisons: lowest 96/128: allow 33%
			matchRFP = false
		}
	}

	// remember result
	oCanvasInfo.cache.info[hash] = {
		'fp': isFP,
		'notation': isNotation,
		'rfp': matchRFP,
	}
	return oCanvasInfo.cache.info[hash]
}

function check_png_info(dataURL, metric) {
	try {
		// https://stackoverflow.com/a/37997175
		var PNG = {
			parse: function() {
				var base64 = dataURL.split('base64,')[1]
				var byteData = PNG.utils.base64StringToByteArray(base64);
				var parsedPngData = PNG.utils.parseBytes(byteData);
				return PNG.utils.enrichParsedData(parsedPngData);
			},
			utils: {
				base64StringToByteArray: function(base64String) {
					//http://stackoverflow.com/questions/16245767/creating-a-blob-from-a-base64-string-in-javascript
					var byteCharacters = atob(base64String);
					var byteNumbers = new Array(byteCharacters.length);
					for (var i = 0; i < byteCharacters.length; i++) {
						byteNumbers[i] = byteCharacters.charCodeAt(i);
					}
					return new Uint8Array(byteNumbers);
				},
				parseBytes: function(bytes) {
					var pngData = {};
					//see https://en.wikipedia.org/wiki/Portable_Network_Graphics
					//verify file header
					pngData['headerIsValid'] = bytes[0] == 0x89
						&& bytes[1] == 0x50
						&& bytes[2] == 0x4E
						&& bytes[3] == 0x47
						&& bytes[4] == 0x0D
						&& bytes[5] == 0x0A
						&& bytes[6] == 0x1A
						&& bytes[7] == 0x0A
					if (!pngData.headerIsValid) {
						console.warn('Provided data does not belong to a png');
						return pngData;
					}
					//parsing chunks
					var chunks = [];
					var chunk = PNG.utils.parseChunk(bytes, 8);
					chunks.push(chunk);
					while (chunk.name !== 'IEND') {
						chunk = PNG.utils.parseChunk(bytes, chunk.end);
						chunks.push(chunk);
					}
					pngData['chunks'] = chunks;
					return pngData;
				},
				parseChunk: function(bytes, start) {
					var chunkLength = PNG.utils.bytes2Int(bytes.slice(start, start + 4));

					var chunkName = '';
					chunkName += String.fromCharCode(bytes[start + 4]);
					chunkName += String.fromCharCode(bytes[start + 5]);
					chunkName += String.fromCharCode(bytes[start + 6]);
					chunkName += String.fromCharCode(bytes[start + 7]);

					var chunkData = [];
					for (var idx = start + 8; idx<chunkLength + start + 8; idx++) {
						chunkData.push(bytes[idx]);
					}
					//TODO validate crc as required!
					return {
						start: start,
						end: Number(start) + Number(chunkLength) + 12, //12 = 4 (length) + 4 (name) + 4 (crc)
						length: chunkLength,
						name: chunkName,
						data: chunkData,
						crc: [
							bytes[chunkLength + start + 8],
							bytes[chunkLength + start + 9],
							bytes[chunkLength + start + 10],
							bytes[chunkLength + start + 11]
						],
						crcChecked: false
					};
				},
				enrichParsedData: function(pngData) {
					var idhrChunk = PNG.utils.getChunk(pngData, 'IDHR');

					//see http://www.libpng.org/pub/png/spec/1.2/PNG-Chunks.html
					pngData.width = PNG.utils.bytes2Int(idhrChunk.data.slice(0, 4));
					pngData.height = PNG.utils.bytes2Int(idhrChunk.data.slice(4, 8));
					pngData.bitDepth = PNG.utils.bytes2Int(idhrChunk.data.slice(8, 9));
					pngData.colorType = PNG.utils.bytes2Int(idhrChunk.data.slice(9, 10));
					pngData.compressionMethod = PNG.utils.bytes2Int(idhrChunk.data.slice(10, 11));
					pngData.filterMethod = PNG.utils.bytes2Int(idhrChunk.data.slice(11, 12));
					pngData.interlaceMethod = PNG.utils.bytes2Int(idhrChunk.data.slice(12, 13));

					pngData.isGreyScale = pngData.colorType == 0 || pngData.colorType == 4;
					pngData.isRgb = pngData.colorType == 2 || pngData.colorType == 6;
					pngData.hasAlpha = pngData.colorType == 4 || pngData.colorType == 6;
					pngData.hasPaletteMode = pngData.colorType == 3 && PNG.utils.getChunk(pngData, 'PLTE') != null;
					return pngData;
				},
				getChunks: function(pngData, chunkName) {
					var chunksForName = [];
					for (var idx = 0; idx<pngData.chunks.length; idx++) {
						if (pngData.chunks[idx].name = chunkName) {
							chunksForName.push(pngData.chunks[idx]);
						}
					}
					return chunksForName;
				},
				getChunk: function(pngData, chunkName) {
					for (var idx = 0; idx<pngData.chunks.length; idx++) {
						if (pngData.chunks[idx].name = chunkName) {
							return pngData.chunks[idx];
						}
					}
					return null;
				},
				bytes2Int: function(bytes) {
					var ret = 0;
					for (var idx = 0; idx<bytes.length; idx++) {
						ret += bytes[idx];
						if (idx < bytes.length - 1) {
							ret = ret << 8;
						}
					}
					return ret;
				}
			}
		}
		var pngData = PNG.parse();
		return (pngData)
	} catch(e) {
		log_alert(9, 'canvas_info_'+ metric, e+'')
		return zErr
	}
}

const get_canvas_fixed = (sizeW, sizeH, source = '') => new Promise(resolve => {
	// toBlob + toDataURL: a constant/fixed canvas for all time

	function check(data) {
		// only called if per-execution
		let len = data.length
		if (![166,170,174,178].includes(len)) {return false}
		let slice1 = data.slice(72,80)
		if ('lEQVQoU2' == slice1) {
			let	slice2 = data.slice(data.length - 10, data.length)
			if ('VORK5CYII=' == slice2 || '5ErkJggg==' == slice2  || 'lFTkSuQmCC' == slice2) {
				return true // RFP
			}
		}
		return false
	}

	var known = {
		createHashes: function(testNo, source = ''){
			let isContext
			let isContextSolid

			let outputs = [
				{
					name: 'convertToBlob'+ source,
					value: function(){
						return new Promise(async function(resolve, reject){
							const METRIC = 'convertToBlob'+ source
							if (isOffscreen || isTransfer) {
								// don't retest on errors
								if (undefined !== oErrors[METRIC]) {resolve(zErr)}
								try {
									var timeout0 = window.setTimeout(function(){
										oErrors[METRIC] = zErrTime
										resolve(zErrTime)
									}, 750)
									if (!runTE) {
										let context = (undefined == isContext ? getKnown() : isContext)
										var reader = new FileReader()
										reader.onload = function(){
											let value = reader.result
											if (runST) {value =''}
											let typeCheck = typeFn(value)
											if ('string' === typeCheck ) {
												oData[METRIC][testNo] = value
												resolve('success')
											} else {
												oErrors[METRIC] = zErrType + typeCheck
												resolve(zErr)
											}
										}
										reader.onerror = function(){
											oErrors[METRIC] = zErr +' undefined [.onerror]'
											reject(zErr)
										}
										const blob = await context.canvas.convertToBlob()
										window.clearTimeout(timeout0)
										reader.readAsDataURL(blob)
									}
								} catch(e) {
									oErrors[METRIC] = e+''
									resolve(zErr)
								}
							} else {
								resolve(zSKIP)
							}
						})
					}
				},
				{
					name: 'convertToBlob_solid',
					value: function(){
						return new Promise(async function(resolve, reject){
							const METRIC = 'convertToBlob_solid'
							if (!isOffscreen) {resolve(zSKIP)} else {
								// don't retest on errors
								if (undefined !== oErrors[METRIC]) {resolve(zErr)}
								try {
									var timeout0 = window.setTimeout(function(){
										oErrors[METRIC] = zErrTime
										resolve(zErrTime)
									}, 750)
									if (!runTE) {
										let context = (undefined == isContextSolid ? getKnownSolid() : isContextSolid)
										var reader = new FileReader()
										reader.onload = function(){
											let value = reader.result
											if (runST) {value =''}
											let typeCheck = typeFn(value)
											if ('string' === typeCheck ) {
												oData[METRIC][testNo] = value
												resolve('success')
											} else {
												oErrors[METRIC] = zErrType + typeCheck
												resolve(zErr)
											}
										}
										reader.onerror = function(){
											oErrors[METRIC] = zErr +' undefined [.onerror]'
											reject(zErr)
										}
										const blob = await context.canvas.convertToBlob()
										window.clearTimeout(timeout0)
										reader.readAsDataURL(blob)
									}
								} catch(e) {
									oErrors[METRIC] = e+''
									resolve(zErr)
								}
							}
						})
					}
				},
				{
					name: 'toBlob'+ source,
					value: function(){
						return new Promise(async function(resolve, reject){
							const METRIC = 'toBlob'+ source
							// don't retest on errors
							if (undefined !== oErrors[METRIC]) {resolve(zErr)}
							try {
								var timeout2 = window.setTimeout(function(){
									oErrors[METRIC] = zErrTime
									resolve(zErrTime)
								}, 750)
								if (!runTE) {
									let context = (undefined == isContext ? getKnown() : isContext)
									var reader = new FileReader()
									reader.onload = function(){
										let value = reader.result
										if (runST) {value =''}
										let typeCheck = typeFn(value)
										if ('string' === typeCheck ) {
											oData[METRIC][testNo] = value
											resolve('success')
										} else {
											oErrors[METRIC] = zErrType + typeCheck
											resolve(zErr)
										}
									}
									reader.onerror = function(){
										oErrors[METRIC] = zErr +' undefined [.onerror]'
										reject(zErr)
									}
									if (isOffscreen || isTransfer) {
										const blob = await context.canvas.toBlob()
										window.clearTimeout(timeout2)
										reader.readAsDataURL(blob)
									} else {
										context.canvas.toBlob(function(blob){
											window.clearTimeout(timeout2)
											reader.readAsDataURL(blob)
										})
									}
								}
							} catch(e) {
								oErrors[METRIC] = e+''
								resolve(zErr)
							}
						})
					}
				},
				{
					name: 'toBlob_solid'+ (isDoc ? '' : source),
					value: function(){
						return new Promise(function(resolve, reject){
							// we don't need a source string for solids, we only do one test
							const METRIC = 'toBlob_solid'+ (isDoc ? '' : source)
							// don't retest on errors
							if (undefined !== oErrors[METRIC]) {resolve(zErr)}
							try {
								// we don't need multiple solid tests
								if (!isDoc) {throw zSKIP}
								var timeout3 = window.setTimeout(function(){
									oErrors[METRIC] = zErrTime
									resolve(zErrTime)
								}, 750)
								if (!runTE) {
									let context = (undefined == isContextSolid ? getKnownSolid() : isContextSolid)
									context.canvas.toBlob(function(blob){
										window.clearTimeout(timeout3)
										var reader = new FileReader()
										reader.onload = function(){
											let value = reader.result
											if (runST) {value =''}
											let typeCheck = typeFn(value)
											if ('string' === typeCheck ) {
												oData[METRIC][testNo] = value
												resolve('success')
											} else {
												oErrors[METRIC] = zErrType + typeCheck
												resolve(zErr)
											}
										}
										reader.onerror = function(){
											oErrors[METRIC] = zErr +' undefined [.onerror]'
											reject(zErr)
										}
										reader.readAsDataURL(blob)
									})
								}
							} catch(e) {
								if (e+'' == zSKIP) {
									resolve(zSKIP)
								} else {
									oErrors[METRIC] = e+''
									resolve(zErr)
								}
							}
						})
					}
				},
				{
					name: 'toDataURL'+ source,
					value: function(){
						let METRIC = 'toDataURL'+ source
						if (isOffscreen || isTransfer) {return zSKIP} // no such thing as OffscreenCanvas.toDataURL
						// don't retest on errors
						if (undefined !== oErrors[METRIC]) {return zErr}
						try {
							let context = (undefined == isContext ? getKnown() : isContext)
							let data = context.canvas.toDataURL()
							if (runST) {data = undefined}
							let typeCheck = typeFn(data)
							if ('string' !== typeCheck) {throw zErrType + typeCheck}
							oData[METRIC][testNo] = data
							return 'success'
						} catch(e) {
							oErrors[METRIC] = e+''
							return zErr
						}
					}
				},
				{
					name: 'toDataURL_solid'+ (isDoc ? '' : source),
					value: function(){
						// we don't need a source string for solids, we only do one test
						let METRIC = 'toDataURL_solid'+ (isDoc ? '' : source)
						// we don't need multiple solid tests
						if (!isDoc) {return zSKIP}
						if (undefined !== oErrors[METRIC]) {return zErr}
						try {
							let context = (undefined == isContextSolid ? getKnownSolid() : isContextSolid)
							let data = context.canvas.toDataURL()
							if (runST) {data = undefined}
							let typeCheck = typeFn(data)
							if ('string' !== typeCheck) {throw zErrType + typeCheck}
							oData[METRIC][testNo] = data
							return 'success'
						} catch(e) {
							oErrors[METRIC] = e+''
							return zErr
						}
					}
				},
			];
			function getKnown(){
				let canvas, tmp, doc
				if (isOffscreen) {
					canvas = new OffscreenCanvas(sizeW, sizeH)
				} else {
					if ('_createHTMLDocument' == source) {
						doc = document.implementation.createHTMLDocument('')
					} else if ('_parseFromString' == source) {
						doc = (new DOMParser).parseFromString('','application/xhtml+xml') // 'text/html'
					} else if ('_parseHTMLUnsafe' == source) {
						doc = Document.parseHTMLUnsafe('')
					} else if ('_parseHTML' == source) {
						doc = Document.parseHTML('')
					} else if ('_iframe' == source) {
						doc = dom.tzpIframe.contentDocument
					} else {
						doc = document
					}
					tmp = doc.createElement('canvas')
					tmp.width = sizeW; tmp.height = sizeH
					if (isTransfer) {
						canvas = tmp.transferControlToOffscreen()
					} else {
						canvas = tmp
					}
				}
				let ctx = canvas.getContext('2d')
				// color the background
				ctx.fillStyle = 'rgba('+ solidPink +')'
				ctx.fillRect(0, 0, sizeW, sizeH)
				// trigger fillText stealth
				let fpText = '\u2588\u2588\u2588\u2588' // full block
				ctx.font = '512px sans-serif' // large
				ctx.textBaseline = 'top'
				ctx.textBaseline = 'alphabetic'
				ctx.fillText(fpText,0,0)
				for (let x = 0; x < sizeW; x++) {
					let xEven = (x % 2 == 0)
					for (let y = 0; y < sizeH; y++) {
						let yEven = (y % 2 == 0)
						let isRandom = (xEven + yEven == 1 || xEven + yEven == 2) // 3/4ths
						if (isRandom) {
							ctx.fillStyle = 'rgba('+ (x*y) +','+ (x * 16) +','+ (y * 16) +',255)'
							ctx.fillRect(x, y, 1, 1)
						}
					}
				}
				oCanvasInfo.draws.fixed.push(source +' '+ testNo +' image')
				isContext = ctx
				return isContext
			}
			function getKnownSolid(){
				let canvas
				if (isOffscreen) {canvas = new OffscreenCanvas(sizeW, sizeH)
				} else {
					canvas = document.createElement('canvas')
					canvas.width = sizeW; canvas.height = sizeH
				}
				let ctx = canvas.getContext('2d')
				ctx.fillStyle = 'rgba('+ solidPink +')'
				ctx.fillRect(0, 0, sizeW, sizeH)
				oCanvasInfo.draws.fixed.push(source +' '+ testNo +' solid')
				isContextSolid = ctx
				return isContextSolid
			}
			function isSupported(output){
				// not going to check for toBlob (FF18) or toDataURL (FF2) support
				let supported = undefined !== window[property]
				if (supported) {
					if ('_parseHTMLUnsafe' == source) {supported = undefined !== Document.parseHTMLUnsafe
					} else if ('_parseHTML' == source) {supported = undefined !== Document.parseHTML
					} else if ('_transfer' == source) {
						supported = undefined !== window['OffscreenCanvas'] && window.HTMLCanvasElement.prototype.hasOwnProperty('transferControlToOffscreen')
					}
				}
				if (supported) {
					if (output.name.includes('convert')) {
						supported = undefined !== window['OffscreenCanvas'] && window['OffscreenCanvas'].prototype.hasOwnProperty('convertToBlob')
					}
				}
				return supported
			}
			var finished = Promise.all(outputs.map(function(output){
				return new Promise(function(resolve, reject){
					var displayValue
					var supported = isSupported(output)
					if (zSKIP !== output.value()) {oCanvasInfo.support[output.name] = supported}
					if (supported){
						displayValue = output.value()
					} else {
						oErrors[output.name] = zNA; displayValue = zNA
					}
					Promise.resolve(displayValue).then(function(displayValue){
						output.displayValue = displayValue
						resolve(output)
					}, function(e){
						oErrors[output.name] = e+''; output.displayValue = zErr
						resolve(zErr)
					})
				})
			}))
			return finished
		}
	}

	let solidPink = '224,33,138,255' // go Barbie!
	let oData = {}, oErrors = {}
	let isDoc = '_doc' == source
	let isOffscreen = '_offscreen' == source, isTransfer = '_transfer' == source

	let aData = ['toBlob'+ source]
	if (isOffscreen) {
		aData.push('convertToBlob'+ source,'convertToBlob_solid')
	} else if (isTransfer) {
		aData.push('convertToBlob'+ source)
	} else {
		aData.push('toDataURL'+ source)
		if (isDoc) {aData.push('toBlob_solid','toDataURL_solid')}
	}
	aData.sort()
	aData.forEach(function(item){oData[item] = {}})
	let property = isOffscreen ? 'OffscreenCanvasRenderingContext2D' : 'CanvasRenderingContext2D'

	Promise.all([
		known.createHashes(0, source),
		known.createHashes(1, source),
	]).then(function(res){
		//let m = 'fixed'+ source
		//console.log(m, oData)
		//console.log(m, oErrors)
		//console.log(m, res)

		let oRaw = {}
			// changes to compression levels, libraries, library versions can all change hashes
			// see FF96+ (1724331, 1737038), see library changes in 1910796, 1949947, 2017549
		// ToDo: check grfx/hardware/compression configs
		let oKnown = {
			// comfirmed windows unless stated
			// i do not know if these hashes cover all gecko results over all devices/hardware
			// old-timey added if we drop min block version
			'image': [
				'e328ec8e', // 2017549 FF152+ | my android
				'3afc375a', // FF96-151
				'9da92bdd', // FF52-95
				'96752b2f', // seamonkey140
			],
			'solid': [
				'9d0b9932', // FF152+ | my android
				'56ea6104', // FF96-151
				'b3c52d1d', // FF52-95 | also seamonkey140
			], 
		}
		let oIDAT = {
			// these only cover FF153+ but this protection started before then
			'image': [
				'513794f5', // from 'e328ec8e'
			],
			'solid': [
				'f1ffbc53', // from '9d0b9932'
			]
		}

		for (const k of Object.keys(oData)) {
			let isSingleTest = k.includes('_solid')
			let metric = 'canvas_'+ k
			let summarymetric = k.includes('Blob') ? (k.includes('convert') ? 'convertToBlob' : 'toBlob') : 'toDataURL'

			// if an error,. report that, else compare the two runs etc
			let hash, data ='', notation = (isSingleTest ? rfp_red : silent_rfp_red), notationExtra = ''
			if (undefined !== oErrors[k]) {
				hash = oErrors[k]; data = zErr
				let isSkip = false
				// offscreen toBlob is deprecated
				if ('toBlob_transfer' == k || 'toBlob_offscreen' == k) {
					// blink: TypeError: context.canvas.toBlob is not a function
					// ladybird: TypeError: undefined is not a function (evaluated from 'context.canvas.toBlob')
					if ('TypeError' == hash.slice(0,9) && hash.includes(' not a function')) {
						addDisplay(9, metric, zSKIP)
						isSkip = true
					}
				}
				if (!isSkip) {
					// cleanup unsupported
					if (zNA == hash) {data = ''}
					oRaw[k] = hash
					oRaw[k +'_match'] = zNA == hash ? hash : data
					let display = zNA == hash ? hash : log_error(9, metric, hash)
					addDisplay(9, metric, display,'', notation)
					if (isSingleTest) {
						addData(9, metric, (zNA == hash ? hash : data))
					} else {
						oCanvasInfo.summary[summarymetric][k] = {'health': notation, 'result': (zNA == hash ? hash : data)}
					}
				}
			} else {
				// ToDo: we need a better way to distinguish
					// "protected | whatever | deBG" <-- that doesn't tell me in non-Gecko if pixels were also randomized
						// in gecko, non-spoofed pixels get an 'FPP' added to the FP
					// ^ but when we can decode the PNG and use check_canvas_info then the resultant
					// fp string with pecentage/channels etc does this for us

				// persistent or per execution || no errors so we must have two results
					// tidy oRaw as we go since we've hashed results
				let hash0 = mini(oData[k][0])
				hash = mini(oData[k][1]) // when using a hash, make it the last one read

				// proxy lies check: not used in fixed yet
				let isPropOffscreen = k.includes('ffscreen') || k.includes('transfer') || k.includes('convert')
				let prop = (isPropOffscreen ? 'OffScreenCanvas.' : 'HTMLCanvasElement.') + k.split('_')[0]
				let isProxy = isProxyLie(prop)
				if (undefined == oCanvasInfo.proxycheck[prop]) {oCanvasInfo.proxycheck[prop] = []}
				oCanvasInfo.proxycheck[prop].push(k)

				// cache png session data
				if (undefined == oCanvasInfo.cache.png[hash]) {
					oCanvasInfo.cache.png[hash] = check_png_info(oData[k][1], k)
				}
				// track PNGs per run
				oCanvasInfo.png.push(hash)

				let isChunk = false
				if (zErr !== oCanvasInfo.cache.png[hash]) {
					try {
						// the number of chunks can vary per engine (or compression?)
						// e.g. FF has 3, blink has 4 | cycle the chunks and check for a 'deBG'
						let chunkdata = oCanvasInfo.cache.png[hash].chunks
						for (const key of Object.keys(chunkdata)) {
							if ('deBG' == chunkdata[key].name) {isChunk = true}
						}
					} catch(e) {}
				}
				let isPersistent = hash0 == hash

				let lookup = k.includes('solid') ? 'solid' : 'image'
				let isTrustworthy = false
				if (isPersistent) {
					oRaw[k] = oData[k][0]
					// get IDAT data/hash
					let IDAThash
					try {
						// there can be more than one IDAT chunk
						let tmpIDAT = {}
						let src = oCanvasInfo.cache.png[hash].chunks
						for (let i = 0; i < src.length; i++) {
							if ('IDAT' == src[i].name) {tmpIDAT[i] = src[i]}
						}
						//console.log(tmpIDAT)
						IDAThash = mini(tmpIDAT)
					} catch(e) {
						IDAThash = zErr
					}
					if (isBraveSmart || isChunk || isGecko && !oKnown[lookup].includes(hash)) {
						if (isBraveSmart) {log_debug(9, 'canvas_'+ k +'_ignored', hash)}
						data = 'persistent'+ (isChunk ? ' | deBG' : '')
						hash = data
						// FPP happens on top of extension tampering, so we need to check
						// the underlying IDAT data is a known value
						// don't allow BB to pass if FPP
						if (isFPPFallback && isChunk) {
							if (isGecko && oIDAT[lookup].includes(IDAThash)) {
								// underlying data not changed, has chunks
									// previously we also had && !isProxy but this is redundant and may cause false negatives: if an
									// extension tampers then the underlying data would change so we don't need any isProxyLie checks
								notation = (isSingleTest ? fpp_green : silent_fpp_green)
								data += ' | FPP'
							}
						}
					} else {
						isTrustworthy = true
						data = hash
						hash = 'trustworthy'
					}
					// always display hash + IDAT hash
					notationExtra += s99 +'['+ hash0 + ' | '+ IDAThash +']'+ sc
				} else {
					oRaw[k] = {}
					for (const j of Object.keys(oData[k])) {oRaw[k]['test' + j] = oData[k][j]}
					data = 'per execution'+ (isChunk ? ' | deBG' : '')
					// we don't need to display the different hashes
					notationExtra = '['+ hash0 +', '+ hash +']'
					hash = data
					let isRFP = check(oData[k][1])
					if (isRFP) {
						notation = isSingleTest ? rfp_green : silent_rfp_green
						data += ' | RFP'
					} else {
						notation = isSingleTest ? rfp_red : silent_rfp_red
					}
				}
				addDisplay(9, metric +'_note', s99 + notationExtra + sc)
				if (isSingleTest) {
					addBoth(9, metric, hash,'', notation, data)
				} else {
					addDisplay(9, metric, hash,'', notation)
					// we always return data: if non-tampered it's the hash
					oCanvasInfo.summary[summarymetric][k] = {'health': notation, 'result': data}
				}
				oRaw[k +'_match'] = isPersistent ? hash0 : data // use hash0 as it hasn't been changed
			}
		}
		return resolve(oRaw)
	})
})

const get_canvas_ispoint = (sizeW, sizeH, source ='') => new Promise(resolve => {
	// isPointInPath + isPointInStroke

	var known = {
		createHashes: function(testNo, source){
			let isContext 
			let outputs = [
				{
					name: 'isPointInPath'+ source,
					value: function(){
						const METRIC = 'isPointInPath'+ source
						// don't retest on errors
						if (undefined !== oErrors[METRIC]) {return zErr}
						try {
							let context = (undefined == isContext ? getKnown() : isContext)
							var data = new Uint8Array(sizeW * sizeH)
							var dataR = context.isPointInPath(0, 0)
							if (runST) {dataR = 0}
							let typeCheck = typeFn(dataR)
							if ('boolean' !== typeCheck) {throw zErrType + typeCheck}
							for (let x = 0; x < sizeW; x++){
								for (let y = 0; y < sizeH; y++){
									data[y * sizeW + x] = context.isPointInPath(x, y)
								}
							}
							data = data.join('') //+ (1 == testNo ? '5' : '') // test per execution
							oData[METRIC][testNo] = data
							return ''
						} catch(e) {
							oErrors[METRIC] = e+''
							return zErr
						}
					}
				},
				{
					name: 'isPointInStroke'+ source,
					value: function(){
						const METRIC = 'isPointInStroke'+ source
						// don't retest on errors
						if (undefined !== oErrors[METRIC]) {return zErr}
						try {
							let context = (undefined == isContext ? getKnown() : isContext)
							var data = new Uint8Array(sizeW * sizeH)
							var dataR = context.isPointInStroke(0, 0)
							if (runST) {dataR = 'false'}
							let typeCheck = typeFn(dataR)
							if ('boolean' !== typeCheck) {throw zErrType + typeCheck}
							for (let x = 0; x < sizeW; x++){
								for (let y = 0; y < sizeH; y++){
									data[y * sizeW + x] = context.isPointInStroke(x, y)
								}
							}
							data = data.join('') //+ (1 == testNo ? '5' : '') // test per execution
							oData[METRIC][testNo] = data
							return ''
						} catch(e) {
							oErrors[METRIC] = e+''
							return zErr
						}
					}
				},
			];
			function isSupported(output){
				let supported = undefined !== window[property]
				if (supported) {
					if ('_parseHTMLUnsafe' == source) {supported = undefined !== Document.parseHTMLUnsafe
					} else if ('_parseHTML' == source) {supported = undefined !== Document.parseHTML
					} else if ('_transfer' == source) {
						supported = undefined !== window['OffscreenCanvas'] && window.HTMLCanvasElement.prototype.hasOwnProperty('transferControlToOffscreen')
					}
				}
				if (supported) {
					// servo needs this check
					let key = output.name.includes('Path') ? 'isPointInPath' : 'isPointInStroke'
					supported = window[property].prototype.hasOwnProperty(key)
				}
				return supported
			}
			function getKnown(){
				let canvas, tmp, doc
				if ('_offscreen' == source) {
					canvas = new OffscreenCanvas(sizeW, sizeH)
				} else {
					if ('_createHTMLDocument' == source) {
						doc = document.implementation.createHTMLDocument('')
					} else if ('_parseFromString' == source) {
						doc = (new DOMParser).parseFromString('','application/xhtml+xml') // 'text/html'
					} else if ('_parseHTMLUnsafe' == source) {
						doc = Document.parseHTMLUnsafe('')
					} else if ('_parseHTML' == source) {
						doc = Document.parseHTML('')
					} else if ('_iframe' == source) {
						doc = dom.tzpIframe.contentDocument
					} else {
						doc = document
					}
					tmp = doc.createElement('canvas')
					tmp.width = sizeW; tmp.height = sizeH
					if ('_transfer' == source) {
						canvas = tmp.transferControlToOffscreen()
					} else {
						canvas = tmp
					}
				}
				let ctx = canvas.getContext('2d')
				ctx.fillStyle = 'rgba(255,255,255,255)'
				ctx.beginPath()
				ctx.rect(2,5,8,7)
				ctx.closePath()
				ctx.fill()
				isContext = ctx
				oCanvasInfo.draws.isPoint.push(source +' '+ testNo)
				return isContext
			}
			var finished = Promise.all(outputs.map(function(output){
				return new Promise(function(resolve, reject){
					var displayValue
					var supported = isSupported(output)
					if (zSKIP !== output.value()) {oCanvasInfo.support[output.name] = supported}
					if (supported){
						displayValue = output.value()
					} else {
						oErrors[output.name] = zNA; displayValue = zNA
					}
					Promise.resolve(displayValue).then(function(displayValue){
						output.displayValue = displayValue
						resolve(output)
					}, function(e){
						oErrors[output.name] = e+''; output.displayValue = zErr
						resolve(zErr)
					})
				})
			}))
			return finished
		}
	}

	let oData = {}, oErrors = {}, isDoc = '_doc' == source
	oData['isPointInPath'+ source] = {}; oData['isPointInStroke'+ source] = {}
	let property = '_offscreen' == source ? 'OffscreenCanvasRenderingContext2D' : 'CanvasRenderingContext2D'

	Promise.all([
		known.createHashes(0, source),
		known.createHashes(1, source),
	]).then(function(res){
		//let m = 'isPoint'+ source
		//console.log(m, oData)
		//console.log(m, oErrors)
		//console.log(m, res)

		let oRaw = {}
		let oKnown = {
			// AFAICT these are the same on every engine, every platform, every config?
			'path': ['db0e3f08'],
			'stroke': ['a77e328a'],
		}
		for (const k of Object.keys(oData)) {
			let metric = 'canvas_'+ k
			let summarymetric = k.includes('Path') ? 'isPointInPath' : 'isPointInStroke'

			// if an error,. report that, else compare the tfwo runs etc
			let hash, data ='', notation = silent_rfp_red, notationExtra = ''
			if (undefined !== oErrors[k]) {
				hash = oErrors[k]; data = zErr
				// cleanup unsupported
				if (zNA == hash) {data =''}
				oRaw[k] = hash
				oRaw[k +'_match'] = zNA == hash ? hash : data
				let display = zNA == hash ? hash : log_error(9, metric, hash)
				addDisplay(9, metric, display,'', notation)
				oCanvasInfo.summary[summarymetric][k] = {'health': notation, 'result': (zNA == hash ? hash : data)}
			} else {
				// persistent or per execution || no errors so we must have two results
					// tidy oRaw as we go since we've hashed results
				let hash0 = mini(oData[k][0])
				hash = mini(oData[k][1]) // when using a hash, make it the last one read
				//hash = mini(hash) // test per execution
				//hash = mini(hash); hash0 = hash // test nonRFP persistent
				/* test persistent but different each method: we still sum as persistent: consistency catches hash diffs
				let rndstr = rnd_string()
				hash0 = mini(rndstr)
				hash = hash0
				//*/
				let isPersistent = hash0 == hash

				// proxy lies check: only used as a strict check on RFP
				let isPropOffscreen = k.includes('ffscreen') || k.includes('transfer')
				let prop = (isPropOffscreen ? 'OffscreenCanvasRenderingContext2D.' : 'CanvasRenderingContext2D.') + k.split('_')[0]
				let isProxy = isProxyLie(prop)
				if (undefined == oCanvasInfo.proxycheck[prop]) {oCanvasInfo.proxycheck[prop] = []}
				oCanvasInfo.proxycheck[prop].push(k)

				let lookup = k.includes('Path') ? 'path' : 'stroke'
				let isTrustworthy = false
				if (isPersistent) {
					oRaw[k] = oData[k][0]
					notationExtra = ' ['+ hash +']'
					if (oKnown[lookup].includes(hash)) {
						isTrustworthy = true
						data = 'trustworthy'
					} else {
						if ('93bd94c5' == hash && !isProxy) {notation = silent_rfp_green} // persistent, all zeroes + no proxy lies
						data = 'persistent'
					}
				} else {
					oRaw[k] = {}
					for (const j of Object.keys(oData[k])) {oRaw[k]['test' + j] = oData[k][j]}
					// we don't need to display the different hashes, but lets do it for collapsed rows
					notationExtra = '['+ hash0 +', '+ hash +']'
					data = 'per execution'
				}
				hash = data // before we add extra info
				if (isGecko && silent_rfp_green == notation) {data += ' | RFP'}
				addDisplay(9, metric +'_note', s99 + notationExtra + sc)
				addDisplay(9, metric, hash,'', notation)
				oCanvasInfo.summary[summarymetric][k] = {'health': notation, 'result': (isTrustworthy ? hash : data)}
				// if RFP tampered with we don't want the hash
				oRaw[k +'_match'] = isPersistent && !data.includes('RFP') ? hash0 : data // use hash0 as it hasn't been changed
			}
		}
		return resolve(oRaw)
	})
})

const get_canvas_random = (sizeW, sizeH, source ='') => new Promise(resolve => {
	// getImageData + copyTo: randomized canvas per section ruin
	// FF130+
		// https://developer.mozilla.org/en-US/docs/Web/API/VideoFrame/VideoFrame
		// https://developer.mozilla.org/en-US/docs/Web/API/VideoFrame/copyTo

	var known = {
		createHashes: function(testNo, source){
			let isCanvas
			let isCanvasSolid
			let isContext
			let isContextSolid

			let outputs = [
				{
					name: 'copyTo'+ source,
					value: function(){
						const METRIC = 'copyTo'+ source
						// don't retest on errors
						if (undefined !== oErrors[METRIC]) {return zErr}
						try {
							if (runST) {foo++} // use runST to match other canvas
							let canvas = (undefined == isCanvas ? getKnown('canvas') : isCanvas)
							var frame = new VideoFrame(canvas, {timestamp: 0, format: 'RGBA'})
							let imageData = new Uint8Array(pixelcount * 4)
							Promise.all([
								frame.copyTo(imageData)
							]).then(function(){
								if (runST) {imageData = null}
								if ('object' !== typeFn(imageData, true)) {throw zErrType + typeFn(imageData)}
								if ('BGRA' == frame.format) {
									for (let x=0; x < pixelcount; x++) {
										let k = x * 4, B = imageData[k], R = imageData[k+2]
										imageData[k] = R; imageData[k+2] = B
									}
								}
								oData[METRIC][testNo] = imageData
								try {frame.close()} catch(e) {}
								return 'success'
							})
						} catch(e) {
							oErrors[METRIC] = e+''
							return zErr
						}
					}
				},
				{
					name: 'copyTo_solid'+ (isDoc ? '' : source),
					value: function(){
						// we don't need a source string for solids, we only do one test
						const METRIC = 'copyTo_solid'+ (isDoc ? '' : source)
						// we don't need multiple solid tests
						if (!isDoc) {return zSKIP}
						// don't retest on errors
						if (undefined !== oErrors[METRIC]) {return zErr}
						try {
							if (runST) {foo++} // use runST to match other canvas
							let canvas = (undefined == isCanvasSolid ? getKnownSolid('canvas') : isCanvasSolid)
							var frame = new VideoFrame(canvas, {timestamp: 0, format: 'RGBA'})
							let imageData = new Uint8Array(pixelcount * 4)
							Promise.all([
								frame.copyTo(imageData)
							]).then(function(res){
								if (runST) {imageData = null}
								if ('object' !== typeFn(imageData, true)) {throw zErrType + typeFn(imageData)}						
								if ('BGRA' == frame.format) {
									for (let x=0; x < pixelcount; x++) {
										let k = x * 4, B = imageData[k], R = imageData[k+2]
										imageData[k] = R; imageData[k+2] = B
									}
								}
								oData[METRIC][testNo] = imageData
								try {frame.close()} catch(e) {}
								return 'success'
							})
						} catch(e) {
							oErrors[METRIC] = e+''
							return zErr
						}
					}
				},
				{
					name: 'getImageData'+ source,
					value: function(){
						const METRIC = 'getImageData'+ source
						// don't retest on errors
						if (undefined !== oErrors[METRIC]) {return zErr}
						try {
							let context = (undefined == isContext ? getKnown() : isContext)
							let imageData = context.getImageData(0,0, sizeW, sizeH)
							if (runST) {imageData = null} else if (runSI) {imageData = {}}
							if ('object' !== typeFn(imageData, true)) {throw zErrType + typeFn(imageData)}
							let expected = '[object ImageData]'
							if (imageData+'' !== expected) {throw zErrInvalid +'expected '+ expected +': got '+ imageData +''}
							oData[METRIC][testNo] = imageData.data
							return 'success'
						} catch(e) {
							oErrors[METRIC] = e+''
							return zErr
						}
					}
				},
				{
					name: 'getImageData_solid'+ (isDoc ? '' : source),
					value: function(){
						// we don't need a source string for solids, we only do one test
						const METRIC = 'getImageData_solid'+ (isDoc ? '' : source)
						// we don't need multiple solid tests
						if (!isDoc) {return zSKIP}
						// don't retest on errors
						if (undefined !== oErrors[METRIC]) {return zErr}
						try {
							let context = (undefined == isContextSolid ? getKnownSolid() : isContextSolid)
							let imageData = context.getImageData(0,0, sizeW, sizeH)
							if (runST) {imageData = null} else if (runSI) {imageData = {}}
							if ('object' !== typeFn(imageData, true)) {throw zErrType + typeFn(imageData)}
							let expected = '[object ImageData]'
							if (imageData+'' !== expected) {throw zErrInvalid +'expected '+ expected +': got '+ imageData +''}
							oData[METRIC][testNo] = imageData.data
							return 'success'
						} catch(e) {
							oErrors[METRIC] = e+''
							return zErr
						}
					}
				},
			];
			function getKnown(type){
				let canvas, tmp, doc
				if ('_offscreen' == source) {
					canvas = new OffscreenCanvas(sizeW, sizeH)
				} else {
					if ('_createHTMLDocument' == source) {
						doc = document.implementation.createHTMLDocument('')
					} else if ('_parseFromString' == source) {
						doc = (new DOMParser).parseFromString('','application/xhtml+xml') // 'text/html'
					} else if ('_parseHTMLUnsafe' == source) {
						doc = Document.parseHTMLUnsafe('')
					} else if ('_parseHTML' == source) {
						doc = Document.parseHTML('')
					} else if ('_iframe' == source) {
						doc = dom.tzpIframe.contentDocument
					} else {
						doc = document
					}
					tmp = doc.createElement('canvas')
					tmp.width = sizeW; tmp.height = sizeH
					if ('_transfer' == source) {
						canvas = tmp.transferControlToOffscreen()
					} else {
						canvas = tmp
					}
				}
				let ctx = canvas.getContext('2d')
				// color the background
				ctx.fillStyle = 'rgba('+ oCanvasInfo.draw_solid +')'
				ctx.fillRect(0, 0, sizeW, sizeH)
				// trigger fillText stealth: try to cover every pixel
				let fpText = '\u2588\u2588\u2588\u2588' // full block
				ctx.font = '512px sans-serif' // large
				ctx.textBaseline = 'top'
				ctx.textBaseline = 'alphabetic'
				ctx.fillText(fpText,0,0)
				let dataToDraw = oCanvasInfo.draw_data
				let ignore = 'rgba('+ oCanvasInfo.draw_solid +')'
				for (let y=0; y < sizeH; y++) {
					for (let x=0; x < sizeW; x++) {
						let style = dataToDraw[(y * sizeW) + x]
						if (style !== ignore) {
							ctx.fillStyle = style
							ctx.fillRect(x, y, 1, 1)
						}
					}
				}
				oCanvasInfo.draws['random'].push(source +' '+ testNo +' image')
				isCanvas = canvas
				isContext = ctx
				return ('canvas' == type ? isCanvas : isContext)
			}
			function getKnownSolid(type){
				let canvas = document.createElement('canvas')
				canvas.width = sizeW; canvas.height = sizeH
				let ctx = canvas.getContext('2d')
				ctx.fillStyle = 'rgba('+ oCanvasInfo.draw_solid +')'
				ctx.fillRect(0, 0, sizeW, sizeH)
				oCanvasInfo.draws['random'].push(source +' '+ testNo +' solid')
				isCanvasSolid = canvas
				isContextSolid = ctx
				return ('canvas' == type ? isCanvasSolid : isContextSolid)
			}
			function isSupported(output){
				// not checking getImageData support: it was added in FF2 back in 2006
				let supported = undefined !== window[property]
				if (supported) {
					if ('_parseHTMLUnsafe' == source) {supported = undefined !== Document.parseHTMLUnsafe
					} else if ('_parseHTML' == source) {supported = undefined !== Document.parseHTML
					} else if ('_transfer' == source) {
						supported = undefined !== window['OffscreenCanvas'] && window.HTMLCanvasElement.prototype.hasOwnProperty('transferControlToOffscreen')
					}
				}
				if (supported) {
					if (output.name.includes('copyTo')) {supported = undefined !== window.VideoFrame}
				}
				return supported
			}
			var finished = Promise.all(outputs.map(function(output){
				return new Promise(function(resolve, reject){
					var displayValue
					let supported = isSupported(output)
					if (zSKIP !== output.value()) {oCanvasInfo.support[output.name] = supported}
					if (supported){
						displayValue = output.value()
					} else {
						oErrors[output.name] = zNA; displayValue = zNA
					}
					Promise.resolve(displayValue).then(function(displayValue){
						output.displayValue = displayValue
						resolve(output)
					}, function(e){
						oErrors[output.name] = e+''; output.displayValue = zErr
						resolve(zErr)
					})
				})
			}))
			return finished
		}
	}

	let pixelcount = oCanvasInfo.pixelcount
	let oData = {}, oErrors = {}, oRaw = {}, isDoc = '_doc' == source
	oData['copyTo'+ source] = {}
	oData['getImageData'+ source] = {}
	if (isDoc) {
		oData['copyTo_solid'] = {}
		oData['getImageData_solid'] = {}
	}
	let property = '_offscreen' == source ? 'OffscreenCanvasRenderingContext2D' : 'CanvasRenderingContext2D'

	Promise.all([
		known.createHashes(0, source),
		known.createHashes(1, source),
	]).then(function(res){
		//let m = 'copyTo'+ source
		//console.log(m, oData)
		//console.log(m, oErrors)
		//console.log(m, res)

		for (const k of Object.keys(oData)) {
			oCanvasInfo['rnd_results'][k] = oData[k]
			let isSingleTest = k.includes('_solid')
			let metric = 'canvas_'+ k
			let isGetImage = k.includes('get')
			let summarymetric = isGetImage ? 'getImageData' : 'copyTo'

			// if an error, report that, else compare the two runs etc
			let hash, data ='', notation = (isSingleTest ? rfp_red : silent_rfp_red), notationExtra = ''
			if (undefined !== oErrors[k]) {
				hash = oErrors[k]; data = zErr
				// cleanup unsupported
				if (zNA == hash) {
					data =''
					if (!isGetImage) {
						// copyTo RFP notation: reason for unsupported can't be e.g. offscreen canvas
						if (undefined !== window[property]) {
							notation = (isSingleTest ? rfp_green : silent_rfp_green)
						}
					}
				}
				oRaw[k] = hash
				oRaw[k +'_match'] = zNA == hash ? hash : data
				let display = zNA == hash ? hash : log_error(9, metric, hash)
				addDisplay(9, metric, display,'', notation)
				if (isSingleTest) {
					addData(9, metric, (zNA == hash ? hash : data))
				} else {
					oCanvasInfo.summary[summarymetric][k] = {'health': notation, 'result': (zNA == hash ? hash : data)}
				}
			} else {
				// persistent or per execution || no errors so we muct have two results
					// tidy oRaw as we go since we've hashed results
				let hash0 = mini(oData[k][0])
				hash = mini(oData[k][1]) // when using a hash, make it the last one read
				let oCheck = check_canvas_info(k, 1, hash) // use the last result to be consistent
				/* test persistent but different each method: we still sum as persistent: consistency catches hash diffs
				let rndstr = rnd_string()
				oCheck = {fp: 'rgb | test1', 'notation': '[test1]', 'rfp': false}
				if (k.includes('_iframe')) {
					hash0 = mini(rndstr)
					hash = hash0
					oCheck = {fp: 'rgb | test2', 'notation': '[test2]', 'rfp': false}
				}
				//*/
				let isPersistent = hash0 == hash

				// proxy lies check: only used as a strict check on RFP getImageData
				let isPropOffscreen = k.includes('ffscreen') || k.includes('transfer')
				let prop = (isPropOffscreen ? 'OffscreenCanvasRenderingContext2D.' : 'CanvasRenderingContext2D.') + k.split('_')[0]
				if (k.includes('copyTo')) {prop = 'VideoFrame.copyTo'}
				let isProxy = isProxyLie(prop)
				if (undefined == oCanvasInfo.proxycheck[prop]) {oCanvasInfo.proxycheck[prop] = []}
				oCanvasInfo.proxycheck[prop].push(k)

				let isTrustworthy = false
				notationExtra = isPersistent ? '['+ hash +']' : ''
				if ('skip' == oCheck) {
					isTrustworthy = true
					data = 'trustworthy' // the test is random, return a stable FP
					hash = data
					oRaw[k] = oData[k][0]
				} else {
					// we have tampering
					let isRFP = oCheck.rfp // used on getImageData
					if (isPersistent) {
						oRaw[k] = oData[k][0]
						data = 'persistent'
						//notationExtra = ' [persistent]'
					} else {
						data = 'per execution'
						oRaw[k] = {}
						for (const j of Object.keys(oData[k])) {oRaw[k]['test' + j] = oData[k][j]}
						//notationExtra = ' [per execution]'
						if (isGetImage) {
							if (isRFP && !isProxy) { // getImageData meets rfp stats, no lies
								notation = (isSingleTest ? rfp_green : silent_rfp_green)
							}
						}
					}
					hash = data // before we append extra info
					notationExtra += ' '+ oCheck.notation
					let notationCheck = (isSingleTest ? rfp_green : silent_rfp_green)
					if (isGetImage && isGecko && notationCheck == notation) {
						// getImageData RFP doesn't need oCheck.fp e.g. rgba | pixel % high | chaotic movement
						data += ' | RFP' 
					} else {
						data += ' | '+ oCheck.fp
					}
				}
				addDisplay(9, metric +'_note', s99 + notationExtra + sc)	
				if (isSingleTest) {
					// solids are fine unprotected, they leak nothing: FF doesn't protect copyTo/getImageData period
					// but the least we can do is FPPFallback (i.e exclude BB) the solids to an ok health
					if (isFPPFallback && 'trustworthy' == data) {
						notation = sgtick+'no protection needed]'+sc
					}
					addBoth(9, metric, hash,'', notation, data)
				} else {
					addDisplay(9, metric, hash,'', notation)
					oCanvasInfo.summary[summarymetric][k] = {'health': notation, 'result': (isTrustworthy ? hash : data)}
				}
				oRaw[k +'_match'] = isPersistent ? hash0 : data // use hash0 as it hasn't been changed
			}
		}
		return resolve(oRaw)
	})
})

const outputCanvas = () => new Promise(resolve => {
	if (gRun && sectionIgnore.includes('canvas')) {return resolve()}

	const sizeW = 16, sizeH = 8, pixelcount = sizeW * sizeH
	// generate random image data used across several tests
	function generate() {
		let solidClrs, dataToDraw = [], indexFont = []
		let tmpDrawn = new Uint8ClampedArray(sizeW * sizeH * 4)
		let tmpSolid = new Uint8ClampedArray(sizeW * sizeH * 4)
		let solidR = Math.floor(Math.random()*255),
			solidG = Math.floor(Math.random()*255),
			solidB = Math.floor(Math.random()*255)
		solidClrs = solidR +','+ solidG +','+ solidB
		if ('0,0,0' == solidClrs || '255,255,255' == solidClrs) {solidClrs = '128,128,128'} // don't allow solid white or black
		solidClrs += ',255'
		let counter = -1
		for (let x=0; x < sizeW; x++) {
			let xEven = (x % 2 == 0)
			for (let y=0; y < sizeH; y++) {
				counter ++
				let k = counter * 4
				let yEven = (y % 2 == 0)
				// xEven + yEven == 1 = checkerboard = 1/2
				// xEven + yEven == 2 = another 1/4
				// xEven + yEven == 0 = the remainder: of which we can further reduce e.g. multples of 3
				let isRandom = (xEven + yEven == 1 || xEven + yEven == 2) // 3/4ths
				if (!isRandom) {
					if ((x * y) % 3 == 0 ) {isRandom = true} // brings us to 113/128
				}
				if (isRandom) {
					// random: 113
					let valueR = Math.floor(Math.random()*255),
						valueG = Math.floor(Math.random()*255),
						valueB = Math.floor(Math.random()*255)
					tmpDrawn[k] = valueR
					tmpDrawn[k+1] = valueG
					tmpDrawn[k+2] = valueB
					tmpDrawn[k+3] = 255
					dataToDraw.push('rgba('+ valueR +','+ valueG +','+ valueB +',255)')
				} else {
					indexFont.push(k)
					// solid: 15
					tmpDrawn[k] = solidR
					tmpDrawn[k+1] = solidG
					tmpDrawn[k+2] = solidB
					tmpDrawn[k+3] = 255
					dataToDraw.push('rgba('+ solidClrs +')')
				}
				// solid
				tmpSolid[k] = solidR
				tmpSolid[k+1] = solidG
				tmpSolid[k+2] = solidB
				tmpSolid[k+3] = 255
			}
		}
		// cache array analysis + PNG data across sessions
		let oCache = undefined == oCanvasInfo.cache ? {'info': {}, 'png': {}} : oCanvasInfo.cache
		// reset: useless with per execution
		for (const k of Object.keys(oCache)) {if (Object.keys(oCache[k]).length > 10) {oCache[k] = {}}}
		oCanvasInfo = {
			'cache': oCache, // session data
			'draw_data': dataToDraw,
			'draw_font': indexFont,
			'draw_solid': solidClrs,
			'drawn': tmpDrawn,
			'drawn_hash': mini(tmpDrawn),
			'drawn_solid': tmpSolid,
			'drawn_solid_hash': mini(tmpSolid),
			'draws': {'random': [], 'isPoint': [], 'fixed': []},
				// ^ track: draw only once per testNo
				// must draw per testNo as spoof could be when drawing not reading
			'height': sizeH,
			'pixelcount': pixelcount,
			'png': [], // data per section run
			'proxycheck': {},
			'summary': {
				'convertToBlob': {},
				'copyTo': {},
				'getImageData': {},
				'isPointInPath': {},
				'isPointInStroke': {},
				'toBlob': {},
				'toDataURL': {},
			},
			'support': {},
			'rnd_results': {}, // nice to be able to look these up
			'width': sizeW,
		}
	}

	// iframe: we use tzpIframe.contentDocument which is an empty generic about:blank
	/* support notes
		parseFromString: FF1+   Safari1.3+ Chrome18+
		      parseHTML: FF148+ Safari-No  Chrome146+
		parseHTMLUnsafe: FF128+ Safari26+  Chrome124+
			^ FF123-127 partial support throws NS_ERROR_UNEXPECTED
			^ i.e supported = undefined !== Document.parseHTMLUnsafe -> returns true
			^ oh dear, how sad, update your FF
		transferControlToOffscreen: FF105+, Safari-16.4+, Chrome64+
	*/

	generate()
	Promise.all([
		// fixed
		get_canvas_fixed(sizeW, sizeH, '_createHTMLDocument'),
		get_canvas_fixed(sizeW, sizeH, '_doc'),
		get_canvas_fixed(sizeW, sizeH, '_iframe'),
		get_canvas_fixed(sizeW, sizeH, '_offscreen'),
		get_canvas_fixed(sizeW, sizeH, '_parseFromString'),
		get_canvas_fixed(sizeW, sizeH, '_parseHTML'),
		get_canvas_fixed(sizeW, sizeH, '_parseHTMLUnsafe'),
		get_canvas_fixed(sizeW, sizeH, '_transfer'),
		// isPoint
		get_canvas_ispoint(sizeW, sizeH, '_createHTMLDocument'),
		get_canvas_ispoint(sizeW, sizeH, '_doc'),
		get_canvas_ispoint(sizeW, sizeH, '_iframe'),
		get_canvas_ispoint(sizeW, sizeH, '_offscreen'),
		get_canvas_ispoint(sizeW, sizeH, '_parseFromString'),
		get_canvas_ispoint(sizeW, sizeH, '_parseHTML'),
		get_canvas_ispoint(sizeW, sizeH, '_parseHTMLUnsafe'),
		get_canvas_ispoint(sizeW, sizeH, '_transfer'),
		// random
		get_canvas_random(sizeW, sizeH, '_createHTMLDocument'),
		get_canvas_random(sizeW, sizeH, '_doc'),
		get_canvas_random(sizeW, sizeH, '_iframe'),
		get_canvas_random(sizeW, sizeH, '_offscreen'),
		get_canvas_random(sizeW, sizeH, '_parseFromString'),
		get_canvas_random(sizeW, sizeH, '_parseHTML'),
		get_canvas_random(sizeW, sizeH, '_parseHTMLUnsafe'),
		get_canvas_random(sizeW, sizeH, '_transfer'),
	]).then(function(res){
		//console.log(res)
		let newobj = {}, tmpmatch = {}
		let aSkip = ['copyTo','getIma']
		res.forEach(function(obj){
			for (const k of Object.keys(obj).sort()) {
				if (!k.includes('match')) {
					// combine raw data returns
					// skip randomized data such as getImageData/copyTo as its meaningless
					if (!aSkip.includes(k.slice(0,6))) {newobj[k] = obj[k]}
				} else {
					// group results
					let value = obj[k]
					if (undefined == tmpmatch[value]) {tmpmatch[value] = []}
					let key = k.replace('_match','')
					key = key.replace('_doc','')
					if ('convertToBlob_offscreen' == key) {key = 'convertToBlob'}
					tmpmatch[value].push(key)
				}
			}
		})
		//console.log(tmpmatch)
		// data
		let dataobj = {}
		for (const k of Object.keys(newobj).sort()) {dataobj[k] = newobj[k]} // sort into final obj
		sDetail[isScope]['canvas_data'] = dataobj
		addDisplay(9, 'canvas_data', addButton(9,'canvas_data','data'))
		// PNG data
		let aPNG = dedupeArray(oCanvasInfo.png)
		if (aPNG.length) {
			aPNG.sort()
			let tmpobj = {}
			aPNG.forEach(function(h){tmpobj[h] = oCanvasInfo.cache.png[h]})
			sDetail[isScope]['canvas_png'] = tmpobj
			addDisplay(9, 'canvas_png', addButton(9,'canvas_png','PNG'))
		}
		// summaries
		for (const k of Object.keys(oCanvasInfo.summary)) {
			let metric = 'canvas_'+ k
			let fpdata = {}, setRes = new Set(), countSuccess = 0, notation ='', value
			for (const j of Object.keys(oCanvasInfo.summary[k]).sort()) {
				let key = j.split('_')[1]
				value = oCanvasInfo.summary[k][j].result
				setRes.add(value); fpdata[key] = value
				sDetail[isScope].lookup['canvas_'+ j] = value
				let health = oCanvasInfo.summary[k][j].health
				if (health.includes(tick)) {countSuccess++}
			}
			let countTotal = Object.keys(oCanvasInfo.summary[k]).length
			let strCount = countSuccess +'/'+ countTotal
			notation = (countSuccess == countTotal ? sg : sb) +'['+ strCount +"<span class='health'></span>"

			let aFixed = ['convertToBlob','toBlob','toDataURL']
			if (1 == setRes.size) {
				// strip RFP/FPP from summary display
				let display = value.replace(' | FPP', '')
				display = display.replace(' | RFP', '')
				if (zErr == display) {display += 's'}
				if (countSuccess == countTotal) {
					// not mixed (setRes.size) and complete successes
					// the only possible non-RFP passes possible are toBlob/toDataURL
						// but that's not to say that FPP won't cover more in the future
					notation += (value.includes('FPP') ? ' FPP' : ' RFP') +']'+ sc
				} else {
					notation += ' RFP]'+ sc
				}
				// for fixed tests we display trustworthy not the hash
				if (aFixed.includes(k)) {
					// if it's not persistent or per execution then it's trustworthy
					if ('per' !== value.slice(0,3)) {display = 'trustworthy'}
				}
				addBoth(9, metric, display,'', notation, value)
			} else {
				// mixed: don't add RFP/FPP since we don't know which one it's trying to be
				notation += ']'+ sc
				addData(9, metric, fpdata, mini(fpdata))
				addDisplay(9, metric, 'mixed','', notation)
			}
		}

		// groups: consistency FP
			// trustworthy and per execution items contain all the entropy we need but
			// persistent tampered items lack FP info to draw this distinction
			// and besides, it's a good health check
		// this also captures different persistent hashes: e.g. non-mixed summary|FP might say
			// 'persistent | rgb etc' but consistency will show multiple hashes
		// in order: error, hash0, hash1, n/a | hash0, hash1 in order of first array item
		for (const h of Object.keys(tmpmatch)) { // each hash
			tmpmatch[h].sort() // sort array
			// group hashes: ignore zNA/zErr and anything tampered will have "per" in it
				// e.g. persistent, per execution: nesides a hash can't have the letter p
			if (h !== zNA && h !== zErr && !h.includes('per')) {
				// swap hash for the first item so we can sort
				let key = tmpmatch[h][0]
				tmpmatch[key] = tmpmatch[h]
				delete tmpmatch[h]
			}
		}
		let counter = 1
		for (const h of Object.keys(tmpmatch).sort()) {
			if (h !== zNA && h !== zErr && !h.includes('per')) {
				// swap tmp key for incremental "hash" | use 2 digits
				let suffix = (counter +'').padStart(2,'0')
				tmpmatch['hash'+ suffix] = tmpmatch[h]; counter++
				delete tmpmatch[h]
			}
		}
		// sort into a final object
		let oMatches = {}
		for (const h of Object.keys(tmpmatch).sort()) {oMatches[h] = tmpmatch[h]}

		// health hashes
			// FPP doesn't need special handling, as it only affects to* where we use the hash if persistent
			// i.e ATM we don't get 'persistent | deBG | FPP' to group on. The hash is sufficient
		let oHashes = [
			'7273cbae', // SPEC + everything supported
			'26312521', // RFP {"n/a": [ copyTo* ], "per execution | RFP": [ everything else ], "persistent | RFP": [ isPoint* ]}
		]
		let METRIC = 'canvas_consistency', hash = mini(oMatches)
		if (isSmart) {
			let isCanvasMatch = oHashes.includes(hash)
			// make the notification clickable
			let btncolor = isCanvasMatch ? 'good' : 'bad'
			let btnsymbol = isCanvasMatch ? tick : cross
			let notation = addButton(btncolor, METRIC, "<span class='health'>"+ btnsymbol +"</span>")
			addBoth(9, METRIC, hash, '', notation, oMatches)
		} else {
			addBoth(9, METRIC, hash, addButton(9, METRIC),'', oMatches)
		}
		return resolve()
	})
})

countJS(9)
