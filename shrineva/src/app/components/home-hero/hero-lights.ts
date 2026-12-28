/**
 * Where the dark pieces of the opening lie over the evening picture (percent of the picture) and when each fades, in seconds after the veil starts to lift.
 * Written by tools/pictures/hero_lights.py; do not edit by hand.
 */
export interface HeroLight { id: string; delay: number; css: string; }
export const HERO_LIGHTS: { wide: HeroLight[]; tall: HeroLight[] } = {
  wide: [
    {
      id: 'g',
      delay: 0.28,
      css: 'left:3.867%;top:11.137%;width:96.133%;height:88.863%;background-size:100% 230.4%;background-position:0% 0%'
    },
    {
      id: 'f1',
      delay: 0.56,
      css: 'left:49.733%;top:54.621%;width:41.2%;height:20.735%;background-size:233.333% 987.429%;background-position:0% 100%'
    },
    {
      id: 'f2',
      delay: 0.84,
      css: 'left:50.6%;top:38.152%;width:40.333%;height:28.318%;background-size:238.347% 723.013%;background-position:73.716% 83.076%'
    },
    {
      id: 'f3',
      delay: 1.12,
      css: 'left:50.067%;top:20.853%;width:40.867%;height:36.967%;background-size:235.237% 553.846%;background-position:0% 87.359%'
    },
    {
      id: 'name',
      delay: 1.42,
      css: 'left:44.133%;top:11.137%;width:47.467%;height:43.602%;background-size:202.528% 469.565%;background-position:64.11% 55.441%'
    },
    {
      id: 'skin',
      delay: 1.86,
      css: 'left:43.6%;top:17.062%;width:30.933%;height:56.754%;background-size:310.776% 360.752%;background-position:0% 60.368%'
    }
  ],
  tall: [
    {
      id: 'g',
      delay: 0.28,
      css: 'left:0%;top:26.977%;width:100%;height:73.023%;background-size:100% 306.115%;background-position:0% 0%'
    },
    {
      id: 'f1',
      delay: 0.56,
      css: 'left:31.279%;top:60.558%;width:63.256%;height:16.279%;background-size:158.088% 1373.143%;background-position:0% 100%'
    },
    {
      id: 'f2',
      delay: 0.84,
      css: 'left:32.558%;top:47.628%;width:61.977%;height:22.884%;background-size:161.351% 976.829%;background-position:0% 91.701%'
    },
    {
      id: 'f3',
      delay: 1.12,
      css: 'left:31.628%;top:33.953%;width:62.907%;height:30.419%;background-size:158.965% 734.862%;background-position:0% 79.335%'
    },
    {
      id: 'name',
      delay: 1.42,
      css: 'left:22.442%;top:26.977%;width:72.674%;height:33.767%;background-size:137.6% 661.983%;background-position:0% 62.745%'
    },
    {
      id: 'skin',
      delay: 1.86,
      css: 'left:21.628%;top:30.14%;width:51.279%;height:45.302%;background-size:195.011% 493.429%;background-position:0% 41.18%'
    }
  ]
};
