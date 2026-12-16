/**
 * Recognizable objects for repositories that have no logo of their own.
 *
 * People remember images that contain a concrete, nameable thing, so each entry
 * maps words a repository uses about itself to one object. Order matters: the
 * first match wins, so specific subjects come before broad ones.
 */
const SYMBOLS: readonly (readonly [emoji: string, words: string])[] = [
  // Names that already are an object. Drawing the thing itself beats any category.
  ['🦇', 'bat'],
  ['🦊', 'fox'],
  ['🐻', 'bear'],
  ['🐼', 'panda pandas'],
  ['🐙', 'octopus'],
  ['🦉', 'owl'],
  ['🐝', 'bee hive'],
  ['🦀', 'crab'],
  ['🐢', 'turtle'],
  ['🦄', 'unicorn'],
  ['🐉', 'dragon'],
  ['👻', 'ghost phantom'],
  ['🔥', 'fire flame ember'],
  ['⚡', 'lightning bolt flash'],
  ['🌙', 'moon luna lunar'],
  ['☀️', 'sun solar'],
  ['🌊', 'wave ocean sea'],
  ['🍋', 'lemon'],
  ['☕', 'coffee java'],
  ['💎', 'diamond gem ruby'],
  ['🔨', 'hammer forge'],
  ['🏰', 'castle fortress'],
  ['🌱', 'seed sprout'],
  ['🏙️', 'city'],
  ['🚜', 'forklift tractor'],
  ['🪩', 'club nightclub disco party'],
  ['🦞', 'lobster claw'],
  ['🎬', 'video film movie ffmpeg animation streaming'],
  ['🎵', 'music audio sound spotify podcast midi synth'],
  ['🎙️', 'speech voice tts stt transcription whisper microphone'],
  ['📷', 'photo photos camera image images photography ocr screenshot'],
  ['🎮', 'game games gaming gamedev emulator unity godot'],
  ['🎲', 'random dice boardgame probability'],
  ['🃏', 'poker blackjack'],
  ['🗺️', 'map maps gis geospatial geo navigation'],
  ['🌦️', 'weather climate forecast'],
  ['🚀', 'deploy deployment launch rocket space starter boilerplate'],
  ['🐳', 'docker container containers'],
  ['⛵', 'kubernetes k8s helm'],
  ['🔐', 'security auth authentication password passwords encryption cryptography oauth secrets vault'],
  ['🕵️', 'osint privacy recon forensics pentest'],
  ['🤖', 'agent agents bot bots chatbot robot robotics automation'],
  ['📈', 'trading finance stock stocks market quant analytics metrics dashboard charts monitoring'],
  // How a project gets paid says less than what it does, so money comes after it.
  ['🪙', 'crypto bitcoin token tokens coin defi web3 blockchain ethereum solana wallet'],
  ['💳', 'payment payments billing checkout stripe x402 invoice'],
  ['🧠', 'ai llm llms ml memory neural learning inference model models gpt rag'],
  ['🕷️', 'scraper scraping crawler crawling spider'],
  ['🗄️', 'database db sql postgres mysql sqlite storage backup redis orm'],
  ['🔍', 'search finder lookup index explorer'],
  ['📬', 'email mail newsletter smtp inbox notification notifications'],
  ['💬', 'chat messaging discord telegram slack whatsapp'],
  ['📅', 'calendar schedule scheduler cron date time'],
  ['🗒️', 'notes note todo markdown knowledge'],
  ['📚', 'book books docs documentation library tutorial tutorials course learn awesome list guide'],
  ['🎨', 'design css theme themes color colors ui icons icon art drawing'],
  ['🧩', 'plugin plugins extension extensions module addon integration integrations'],
  ['🧪', 'test testing tests lab experiment benchmark'],
  ['🌐', 'browser web website http network proxy dns vpn translation i18n'],
  ['🏠', 'home smarthome iot homeassistant'],
  ['🍳', 'recipe recipes cooking food kitchen'],
  ['🏥', 'health medical healthcare fitness'],
  ['🛒', 'shop store ecommerce commerce marketplace'],
  ['📦', 'package packages npm bundler build installer'],
  ['⌨️', 'cli terminal shell command editor vim ide'],
  ['🛠️', 'tool tools toolkit utilities utils sdk framework'],
];

const INDEX = new Map<string, number>();
SYMBOLS.forEach(([, words], i) => words.split(' ').forEach((w) => INDEX.has(w) || INDEX.set(w, i)));

const wordsOf = (text: string) => text.replace(/([a-z])([A-Z])/g, '$1 $2').toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);

/**
 * The object that best represents a repository, or undefined when nothing in its
 * name, topics or description names one. The name outranks topics, which
 * outrank the description.
 */
export function symbolFor(repo: { name: string; topics: string[]; description: string }): string | undefined {
  for (const text of [repo.name, repo.topics.join(' '), repo.description]) {
    let best = Infinity;
    for (const w of wordsOf(text)) best = Math.min(best, INDEX.get(w) ?? Infinity);
    if (best !== Infinity) return SYMBOLS[best]![0];
  }
  return undefined;
}
