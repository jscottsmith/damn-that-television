import path from 'node:path';
import { getHomepage, getPost, getPosts, getResume } from './read';

const fixturesRoot = path.join(__dirname, 'fixtures');
const originalNodeEnv = process.env.NODE_ENV;

function setNodeEnv(value: string) {
  (process.env as Record<string, string | undefined>).NODE_ENV = value;
}

afterEach(() => {
  setNodeEnv(originalNodeEnv ?? 'test');
});

describe('given a fixture post', () => {
  test('then the reader returns its title, hero path, and body', () => {
    const post = getPost('sample-post', { root: fixturesRoot });

    expect(post).toMatchObject({
      title: 'Fixture Title',
      kind: 'article',
      company: '',
      companyHref: '',
      role: '',
      hero: '/content-images/posts/sample-post/hero.jpg',
      metaDescription: 'Fixture description',
    });
    expect(getPost('newer-post', { root: fixturesRoot })?.metaDescription).toBe(
      'Published after the fixture.',
    );
    expect(post?.body).toContain('Fixture body paragraph');
  });

  test('then a project can name the company and role', () => {
    const post = getPost('newer-post', { root: fixturesRoot });

    expect(post?.company).toBe('Fixture Studio');
    expect(post?.role).toBe('Designer');
  });
});

describe('given repository content', () => {
  test('then the reader loads the homepage markdown and résumé MDX', () => {
    const homepage = getHomepage();
    const resume = getResume();

    expect(homepage.body).toContain("Hi there, I'm J");
    expect(resume.name).toBe('J Scott Smith');
    expect(resume.jobTitle).toBe('Staff Software Engineer');
    expect(resume.company).toBe('Point One Navigation');
    expect(resume.body).toContain('<ResumeContent');
    expect(resume.body).not.toContain('<WorkHistory');
    expect(resume.jobs.map((job) => `${job.company} ${job.role}`)).toEqual([
      'Point One Navigation Staff Software Engineer',
      'Nike Virtual Studios Engineering Manager',
      'Nike Virtual Studios Senior Full Stack Engineer',
      'HMBradley Senior Software Engineer',
      'Fair Senior Software Engineer',
      'GumGum Senior Web Engineer',
      'HAUS Lead Frontend Developer',
      'Big Storm Studio Designer and Web Developer',
      'CSU Chancellor’s Office Graphic Designer',
      'California State University Summer Arts Graphic Designer',
      'Visual Purple 3D Artist and Animator',
    ]);
    expect(resume.jobs[0]?.present).toBe(true);
    expect(resume.jobs[0]?.logo).toContain('point-one-navigation.png');
    expect(resume.jobs[0]?.body).toContain('centimeter-level positioning');
    expect(resume.jobs[1]?.keywords).toContain('Leadership');
    expect(resume.technologies.intro).toContain(
      'non-exhaustive list of technologies',
    );
    expect(resume.technologies.items).toContain('TypeScript');
    expect(resume.interests).toContain('Leadership');
    expect(resume.education[0]).toMatchObject({
      institution: 'Memorisely',
      copy: 'Product Design UI/UX Bootcamp',
      start: '2022-05-01',
    });
    expect(resume.awards.map((award) => award.title)).toContain(
      'Magna Cum Laude',
    );

    const archaicHorizon = resume.links
      .flatMap((group) => group.items)
      .find((item) => item.label === 'Archaic Horizon');
    expect(archaicHorizon?.href).toBe('/posts/archaic-horizon-net-label');
    expect(JSON.stringify(resume.links)).not.toContain(
      '/words/archaic-horizon-net-label',
    );
  });
});

describe('given repository posts', () => {
  test('then each published post has its kind', () => {
    const archaic = getPost('archaic-horizon-net-label');
    const reactPost = getPost('react-16s-stellar-new-portal-api');
    const tubeDudes = getPost('tube-dudes');

    expect(archaic?.kind).toBe('project');
    expect(archaic?.company).toBe('');
    expect(archaic?.companyHref).toBe('');
    expect(archaic?.role).toBe('');
    expect(archaic?.tags).not.toContain('project');
    expect(reactPost?.kind).toBe('article');
    expect(tubeDudes?.kind).toBe('sketch');
    expect(tubeDudes?.publishedOn).toBe('2018-06-11T05:18:28.000Z');
    expect(tubeDudes?.updatedOn).toBe('2025-10-10T05:22:46.088Z');
    expect(tubeDudes?.description).toBe(
      'Interactive tubular dudes, aka wacky inflatable flailing arm guys.',
    );
    expect(tubeDudes?.tags).toEqual(['canvas', 'springs']);
    expect(tubeDudes?.body).toContain(
      'https://codepen.io/jscottsmith/pen/yEMeaa',
    );

    const neonOrbs = getPost('neon-orbs');
    expect(neonOrbs?.kind).toBe('sketch');
    expect(neonOrbs?.publishedOn).toBe('2019-07-24T03:48:56.000Z');
    expect(neonOrbs?.updatedOn).toBe('2025-10-10T05:20:51.164Z');
    expect(neonOrbs?.tags).toEqual(['canvas', 'curve', 'quadratic']);
    expect(neonOrbs?.body).toContain(
      'https://codepen.io/jscottsmith/pen/KOzgOK',
    );

    const bitfire = getPost('bitfire');
    expect(bitfire?.kind).toBe('sketch');
    expect(bitfire?.title).toBe('Bitfire');
    expect(bitfire?.publishedOn).toBe('2018-12-31T19:12:45.000Z');
    expect(bitfire?.updatedOn).toBe('2019-01-02T03:35:10.000Z');
    expect(bitfire?.description).toBe(
      'An interactive fire effect inspired by the original Doom game.',
    );
    expect(bitfire?.tags).toEqual(['fire', 'pixel', 'doom', 'canvas']);
    expect(bitfire?.body).toContain(
      'https://codepen.io/jscottsmith/pen/dwZjWK',
    );

    const asteroids = getPost('asteroids');
    expect(asteroids?.kind).toBe('sketch');
    expect(asteroids?.publishedOn).toBe('2016-08-16T20:18:44.000Z');
    expect(asteroids?.updatedOn).toBe('2025-10-10T05:26:38.959Z');
    expect(asteroids?.description).toContain('Broad phase collision');
    expect(asteroids?.tags).toEqual([
      'asteroids',
      'broad phase',
      'hit test',
      'collision',
      'aabb',
    ]);
    expect(asteroids?.body).toContain(
      'https://codepen.io/jscottsmith/pen/qNvrXo',
    );

    const waves = getPost('waves');
    expect(waves?.kind).toBe('sketch');
    expect(waves?.publishedOn).toBe('2018-05-18T07:31:30.000Z');
    expect(waves?.updatedOn).toBe('2025-10-10T05:46:27.604Z');
    expect(waves?.description).toBe(
      'A layering of fluid like waves that respond to the cursor.',
    );
    expect(waves?.tags).toEqual([
      'canvas',
      'springs',
      'waves',
      'liquid',
      'fluid',
    ]);
    expect(waves?.body).toContain('https://codepen.io/jscottsmith/pen/PexVVJ');

    const hands = getPost('catch-these-hands');
    expect(hands?.kind).toBe('sketch');
    expect(hands?.title).toBe('Catch these hands');
    expect(hands?.publishedOn).toBe('2018-07-28T19:13:38.000Z');
    expect(hands?.updatedOn).toBe('2025-10-10T05:48:18.571Z');
    expect(hands?.description).toBe(
      'Waving fluid arms that you can push around the screen.',
    );
    expect(hands?.tags).toEqual(['canvas', 'verlet', 'waves']);
    expect(hands?.body).toContain('https://codepen.io/jscottsmith/pen/MBOobz');

    const confetti = getPost('confetti-cannon');
    expect(confetti?.kind).toBe('sketch');
    expect(confetti?.publishedOn).toBe('2016-06-24T06:49:40.000Z');
    expect(confetti?.updatedOn).toBe('2016-07-08T05:14:44.000Z');
    expect(confetti?.description).toContain('Click, drag & release');
    expect(confetti?.tags).toEqual(['canvas', 'confetti']);
    expect(confetti?.body).toContain(
      'https://codepen.io/jscottsmith/pen/VjPaLO',
    );

    const creep = getPost('creep');
    expect(creep?.kind).toBe('sketch');
    expect(creep?.title).toBe('Creep');
    expect(creep?.publishedOn).toBe('2018-08-01T04:23:08.000Z');
    expect(creep?.updatedOn).toBe('2018-08-02T08:23:45.000Z');
    expect(creep?.description).toBe(
      'Eyes that follow the pointer, mousedown to leer.',
    );
    expect(creep?.tags).toEqual(['canvas', 'creep']);
    expect(creep?.body).toContain('https://codepen.io/jscottsmith/pen/QBQXEd');

    const vision = getPost('vision');
    expect(vision?.kind).toBe('sketch');
    expect(vision?.title).toBe('Vision');
    expect(vision?.publishedOn).toBe('2018-08-06T08:26:29.000Z');
    expect(vision?.updatedOn).toBe('2019-05-22T08:25:26.000Z');
    expect(vision?.description).toBe(
      'A projector that aims a cone of light at drifting shapes.',
    );
    expect(vision?.tags).toEqual(['canvas', 'light', 'sight']);
    expect(vision?.body).toContain('https://github.com/ncase/sight-and-light');

    const burger = getPost('good-burger');
    expect(burger?.kind).toBe('sketch');
    expect(burger?.publishedOn).toBe('2018-03-21T16:17:13.000Z');
    expect(burger?.updatedOn).toBe('2018-03-26T05:14:57.000Z');
    expect(burger?.title).toBe('Burger Sliders');
    expect(burger?.description).toContain('Click and drag');
    expect(burger?.tags).toEqual(['canvas', 'sliders']);
    expect(burger?.body).toContain('https://codepen.io/jscottsmith/pen/EEmawe');

    const poppers = getPost('party-poppers');
    expect(poppers?.kind).toBe('sketch');
    expect(poppers?.title).toBe('Party Poppers');
    expect(poppers?.publishedOn).toBe('2021-03-02T21:42:20.000Z');
    expect(poppers?.updatedOn).toBe('2025-02-14T19:51:59.000Z');
    expect(poppers?.description).toContain('Click and drag');
    expect(poppers?.tags).toEqual(['canvas', 'confetti', 'party']);
    expect(poppers?.body).toContain(
      'Click and drag to pop your own party popper',
    );

    const coin = getPost('bruhnke-coin');
    expect(coin?.kind).toBe('sketch');
    expect(coin?.title).toBe('Bruhnke Coin');
    expect(coin?.publishedOn).toBe('2021-12-16T20:12:14.000Z');
    expect(coin?.updatedOn).toBe('2021-12-30T00:45:42.000Z');
    expect(coin?.description).toBe(
      'A gold coin that follows the pointer through falling snow.',
    );
    expect(coin?.tags).toEqual(['canvas', 'pixi', 'snow']);
    expect(coin?.body).toContain('https://bruhnke-coin.vercel.app/');
    expect(coin?.body).toContain('<SketchIframe');
    expect(coin?.body).not.toContain('<CandybarCanvas');

    const lifesGood = getPost('lifes-good-when-you-play-more');
    expect(lifesGood?.title).toBe("Life's good when you play more");
    expect(lifesGood?.publishedOn).toBe('2016-04-01');
    expect(lifesGood?.company).toBe('HAUS');
    expect(lifesGood?.companyHref).toBe('/resume#haus');
    expect(lifesGood?.role).toBe('Frontend Developer');
  });
});

describe('given a blank kind', () => {
  test('then reading posts throws', () => {
    const root = path.join(__dirname, 'fixtures/missing-kind');

    expect(() => getPosts({ root })).toThrow(/kind must be a non-empty string/);
    expect(() => getPost('blank-post', { root })).toThrow(
      /kind must be a non-empty string/,
    );
  });
});

describe('given draft filtering and ordering', () => {
  const options = { root: fixturesRoot };

  test('then production omits draft posts', () => {
    setNodeEnv('production');

    const titles = getPosts(options).map((post) => post.title);

    expect(titles).not.toContain('Draft Post');
    expect(getPost('draft-post', options)).toBeNull();
  });

  test('then other environments include drafts', () => {
    setNodeEnv('test');

    const titles = getPosts(options).map((post) => post.title);

    expect(titles).toContain('Draft Post');
    expect(getPost('draft-post', options)?.title).toBe('Draft Post');
  });

  test('then posts are ordered by publishedOn descending', () => {
    setNodeEnv('test');

    const titles = getPosts(options).map((post) => post.title);

    expect(titles).toEqual([
      'Draft Post',
      'Newer Post',
      'Fixture Title',
      'Older Post',
    ]);
  });

  test('then an unknown uid is a missing result', () => {
    expect(getPost('missing-post', options)).toBeNull();
  });
});
