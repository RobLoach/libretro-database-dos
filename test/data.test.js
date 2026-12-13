const test = require('node:test')
const assert = require('node:assert')
const fs = require('node:fs')
const path = require('node:path')

const lib = path.join(__dirname, '..', 'lib')
const read = name => JSON.parse(fs.readFileSync(path.join(lib, name), 'utf8'))

test('lib files use tab indentation', () => {
	for (const file of fs.readdirSync(lib).filter(file => file.endsWith('.json'))) {
		const content = fs.readFileSync(path.join(lib, file), 'utf8')
		assert.strictEqual(content, JSON.stringify(JSON.parse(content), null, '\t') + '\n', file)
	}
})

test('lib lists are sorted and unique', () => {
	for (const file of ['acceptableExtensions.json', 'diskImageExtensions.json', 'rejectGames.json', 'rejectNames.json', 'rejectTags.json']) {
		const list = read(file)
		assert.deepStrictEqual(list, [...new Set(list)].sort(), file)
	}
	for (const file of ['developers.json', 'genres.json', 'languages.json']) {
		const keys = Object.keys(read(file))
		assert.deepStrictEqual(keys, [...keys].sort(), file)
	}
})

test('extensions are lowercase and start with a dot', () => {
	for (const extension of [...read('acceptableExtensions.json'), ...read('diskImageExtensions.json')]) {
		assert.match(extension, /^\.[a-z0-9]+$/)
	}
})

test('rejectNames are lowercase without an extension', () => {
	for (const name of read('rejectNames.json')) {
		assert.match(name, /^[^A-Z.]+$/, name)
	}
})

test('rejectTags compile', () => {
	for (const pattern of read('rejectTags.json')) {
		assert.doesNotThrow(() => new RegExp(pattern, 'i'), pattern)
	}
})

test('additions are complete', () => {
	const crcs = new Set()
	for (const game of read('additions.json')) {
		assert.strictEqual(typeof game.name, 'string')
		assert.strictEqual(typeof game.filename, 'string')
		assert.ok(Number.isInteger(game.size), game.name)
		assert.match(game.crc, /^[0-9A-F]{8}$/, game.name)
		assert.ok(!crcs.has(game.crc), `${game.name} has a duplicate CRC`)
		crcs.add(game.crc)
	}
})
