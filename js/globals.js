'use strict';

var dom;

const SECTG = '_global', SECTP = '_prereq', SECTNF = 'NON-FP',
	SECT97 = 'properties', SECT98 = 'prototype', SECT99 = 'proxy'

const sectionMap = {
	1: 'screen', 2: 'agent', 3: 'feature', 4: 'region', 5: 'headers', 6: 'storage',
	7: 'devices', 9: 'canvas', 10: 'webgl', 11: 'audio', 12: 'fonts', 13: 'codecs',
	14: 'css', 15: 'elements', 16: 'security', 17: 'timing', 18: 'misc',
}
let sectionOrder = [], // numerical order for objects
	sectionNames = [], // lookup names by number
	sectionNos = {}, // lookup numbers by name
	sectionIgnore = [], // show/hide on dom't run if gRun
	sectionState = 'ac6c4be7' // default empty array: sectionIgnore hash so we know to trigger show/hide

// ToDo: expand: some info can go into lies but we could create new items e.g methods/tampered-data
	// some 'methods/entropy' are in the FP: e.g. canvas/domrect or errors e.g. font sizes
const btnList = ['alerts','debug','errors','lies']

const jsFilesExpected = 15,
	gSectionsExpected = 17,
	expectedMetrics = 147
let jsFiles = 0, gCount = 0, gCountTiming = 0

// global
let gData = { // from sData
	'alertsonce': {'document': {}},
	'debugonce': {'document': {}},
	'errorsonce': {'document': {}},
	'health': {'document': {}},
	'perf': [],
	'timing': {},
}
let gTiming = ['currenttime','date','exslt','instant','mark','navigation','now','performance','reducetimer','resource','timestamp']
let gTimeline

// section
let sData = {}, // final sorted section data: from sDataTemp
	sDataTemp = {}, // unsorted section data
	sDetail = {} // all clickables: lies, fake, valid etc

// scopes
const zFP = 'fingerprint',
	zDOC = 'document',
	zIFRAME = 'iframe'
let isScope = zDOC

// styles
let s0 = " <span class='",
	sb = s0+"bad'>",
	sg = s0+"good'>",
	s1 = s0+"s1'>", // s1+s3+s99: used in perf details
	s3 = s0+"s3'>",
	s99 = s0+"s99'>",
	sc = '</span>'

// common
const zD = 'disabled',
	zE = 'enabled',
	zErr = 'error',
	zErrType = 'TypeError: ',
	zErrTime = 'timed out',
	zErrInvalid = 'Invalid: ',
	zNA = 'n/a',
	zS = 'success',
	zF = 'failed',
	zNEW = sb+'[NEW]'+sc,
	zLIE = 'untrustworthy',
	zSKIP = 'skipped'

let zErrLog = '', // log error in add/Both
	zErrShort = '' // log error in add/Both but display zErr in add/Display

// grab as soon as possible
let isInitial = {height: {}, width: {}}
function get_scr_initial() {
	// we don't need any error entropy: we get these properties again later
	let x, oList = {height: ['innerHeight','outerHeight'], width: ['innerWidth','outerWidth']}
	for (const axis of Object.keys(oList)) {
		let aList = oList[axis]
		aList.forEach(function(k){
			try {
				x = window[k]
				if ('number' !== typeof x || Number.isNaN(x)) {x = zErr}
			} catch(e) {
				x = zErr
			}
			if (k.includes('inner')) {k = 'inner'} else {k = 'outer'}
			isInitial[axis][k] = x
		})
	}
}
get_scr_initial()

// symbols
	// ToDo: u2717 has weird sizing on some platforms depending on what font is used
let tick = '✓', // ✓ u2713, 🗸 u1F5F8
	cross = 'X', //'X', ✗ u2717, 🗴 u1F5F4, 🞩 u1F7A9
	tick0 = tick, cross0 = cross, green_tick0, red_cross0,// persistent health hashes
	oSymbols = {}

// notation
let green_tick, green_benign, green_screen, red_cross, red_benign, red_screen, sgtick, sbx,
	rfp_green, rfp_red, fpp_green, silent_green, silent_red, silent_rfp_green, silent_rfp_red,
	silent_fpp_green, nw_green, nw_red, default_green, default_red, match_green, match_red,
	lang_green, lang_red, locale_green, locale_red, localetz_green, localetz_red, intl_green,
	intl_red, tz_green, tz_red, desktopmode_green
let bb_green, bb_red, bb_slider_red, bb_standard, bb_safer

function setNotations(isBold = false) {
	let health = 'health'+ (isBold ? ' bold ': '')
	green_tick = sg+"<span class='"+ health +"'>"+ tick +'</span>'+sc,
	green_tick0 = sg+"<span class='health'>"+ tick0 +'</span>'+sc,
	green_benign = sg+"[<span class='"+ health +"'>"+ tick +'</span> benign]'+sc,
	green_screen = sg+"[<span class='"+ health +"'>"+ tick +'</span> vs outer]'+sc,
	red_cross = sb+"<span class='"+ health +"'>"+ cross +'</span>'+ sc,
	red_cross0 = sb+"<span class='health'>"+ cross0 +'</span>'+ sc,
	red_benign = sb+"[<span class='"+ health +"'>"+ cross +'</span> benign]'+ sc,
	red_screen = sb+"[<span class='"+ health +"'>"+ cross +'</span> vs outer]'+ sc,
	sgtick = sg +"[<span class='"+ health +"'>"+ tick +'</span> ', 
	sbx = sb +"[<span class='"+ health +"'>" + cross +'</span> ',
	rfp_green = sgtick+'RFP]'+sc,
	rfp_red = sbx+'RFP]'+sc,
	fpp_green = sgtick+'FPP]'+sc,
	silent_green = sg +"[<span class='healthsilent'>"+ tick +'</span>]'+ sc,
	silent_red = sb +"[<span class='healthsilent'>" + cross +'</span>]'+ sc,
	silent_rfp_green = sg +"[<span class='healthsilent'>"+ tick +'</span> RFP]'+ sc,
	silent_rfp_red = sb +"[<span class='healthsilent'>" + cross +'</span> RFP]'+ sc,
	silent_fpp_green = sg +"[<span class='healthsilent'>"+ tick +'</span> FPP]'+ sc,
	nw_green = sgtick+'RFP newwin]'+sc,
	nw_red = sbx+'RFP newwin]'+sc,
	default_green = sgtick+'default]'+sc,
	default_red = sbx+'default]'+sc,
	match_green = sgtick+'match]'+sc,
	match_red = sbx+'match]'+sc,
	lang_green = sgtick+' languages]'+sc,
	lang_red = sbx+' languages]'+sc,
	locale_green = sgtick+'locale]'+sc,
	locale_red = sbx+'locale]'+sc,
	localetz_green = sgtick+'locale + timezone]'+sc,
	localetz_red = sbx+'locale + timezone]'+sc,
	intl_green = sgtick+'intl]'+sc,
	intl_red = sbx+'intl]'+sc,
	tz_green = sgtick+'timezone]'+sc,
	tz_red = sbx+'timezone]'+sc,
	desktopmode_green = sgtick+'RFP desktop mode]'+sc
}
function setNotationsBB(amMB = false) {
	let BB = amMB ? 'MB' : 'TB'
	bb_green = sgtick + BB +']'+sc,
	bb_red = sbx + BB +']'+sc,
	bb_slider_red = sbx + BB +' Slider]'+sc,
	bb_standard = sg+'['+ BB +' Standard]'+sc,
	bb_safer = sg+'['+ BB +' Safer]'+sc // don't tick/cross slider

}
setNotations()
setNotationsBB()

// run once
	// engines
let isBlink = false,
	isEngine = 'undefined',
	isGecko = false,
	isLadybird = false,
	isServo = false,
	isUndefined = false,
	isWebkit = false
	// other
let isArchArray = zNA,
	isArchString = zNA,
	isArchWebGPU,
	isAutoPlay,
	isAutoPlayError,
	isBasic = false,
	isBrave = false,
	isBraveFont = false,
	isBraveSmart = false, // only if FP protection is on
	isDataURI = false,
	isDataURIKeys = '',
	isDesktop = true,
	isDevices,
	isEngineBlocked = true,
	isEngineStr = '',
	isFile = false,
	isFileSystem,
	isFileSystemError,
	isFontDelay = false, // BB win/mac require a delay for async font fallback if font.vis used
	isIonJIT = zNA,
	isOS,
	isOSErr,
	isProps, // window properties
	isProtoProxy = false,
	isRecursion,
	isReporting, // ReportingAPI
	isScrollbar, // used to adjust overlay json format length
	isStyles = ['cursive','math','monospace','sans-serif','serif','system-ui'],
		// FF145+ nightly 1788937 math | 2014703 FF149+
		// 'emoji','ui-monospace','ui-rounded','ui-serif' = currently at least gecko + blink redundant (windows)
		// 'emoji' = better covered in special metric/test targeting emojis/unicode
		// 'fantasy' = not set in gecko (checked Feb 2026) see 536004#c2
	isStylesAll = [
		'cursive','emoji','fangsong','fantasy','math','monospace','sans-serif',
		'serif','system-ui','ui-monospace','ui-rounded','ui-sans-serif','ui-serif',
	],
	isStylesheet,
	isSystemFont = [],
	isVer, // undefined unless gecko so all non-gecko isVer > or < checks are always false
	isVerExtra = '',
	isViewportUnits = {},
	isWindowTamper, // array; if !undefined replaced tamper list in window properties
	isXML = {},
	isXSLT // dom.xslt.enabled

let isBB = false,
	isBBESR = false,
	isBBPlatform = ['windows'], // value only checked to determine isBBESR if isSmart
	isBBVer = [153], // value only checked to determine isBBESR if isSmart
	isMB = false,
	isTB = false,
	isFPPFallback = false // helps track FPP health, block BB giving passes to FPP protections

// region
let languagesSupported = {},
	localesSupported = {},
	isLanguageSmart = false,
	isLocaleValid,
	isLocaleValue,
	isLocaleAlt, // allow variants in checks e.g. en-CA checks en-US values
	isTimeZoneValid,
	isTimeZoneValue,
	// intl.locale
	oIntlLocale = {},
	oIntlLocaleKeys = {},
	oIntlLocalePerf = {},
	// intl.date
	oIntlDate = {},
	oIntlDateKeys = {},
	// test dates
	oIntlDates = {},
	// cached canvas results
	oCanvasInfo = {},
	// screen info for dataURI compare
	oScreenInfo = {} // collate basic data over section run for dataURI compare

// other
let isAudioNoise = false,
	isAudioString ='',
	aDomRect = [true, true, true, true],
	isDomRect = 0, // default non-gecko
	oDomRect = {},
	isDecimal = false,
	isPerf = false,
	isPointerRawUpdate = 'undefined'

// overlay metrics
let overlayScope = 'document',
	overlayFP = '_list',
	overlayHealth = '_summary',
	overlaySection = '',
	overlayName = '',
	overlayCharLen, // length per monospace character
	overlayInfo = '',
	metricsData,
	metricsTitle,
	metricsPrefix = ''

// runtypes
let gt0, gt1,
	gLoad = true,
	gRun = true,
	gClick = true,
	gFS = false, // don't run FS measurements if already tiggered
	gClear = true, // clear excessive console errors from BB and non-gecko
	isBlock = true,
	isFontSizesMore = false, // when true: force 3-pass and group/order by name then generic-font-family
	isFontSizesPrevious = false,
	isSymbolsRandom = 2, // 0 = off, 1 = per page load, 2 = per full FP
	isSkipWidevine = false, // sometimes it's handy not to trigger widevine downloads in testing
	isSmart = false,
	isSmartDataMode = false, // when in data-only mode we still want to run proxy/prototype lies
	isSmartAllowed = false, // data-only mode - do not give off false health signals if not maintained
	isStop = false

// engines | known and undefined are independent
const isAllowKnown = true, // allow known engines besides gecko
	isAllowKnownMin = true, // enforce min req on known engines
	isAllowUndefined = true // allow undefined engines

const isBlockMin = 153,
	isSmartMin = 153

/** DEV **/
// simulate errors
let runSG = false, // break globals
	runST = false, // throw type
	runSI = false, // throw invalid
	runSE = false, // generic if not thrown
	runTE = false, // cause timeout
	runSF = false, // font enumeration tests
	runSL = false // lies
