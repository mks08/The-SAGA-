import { platformBrowserDynamic } from '@angular/platform-browser-dynamic';
import { AppModule } from './app/app.module';

// Reading the bundle and starting the app are two steps, with a breath between them, so that a slow phone can draw a frame in the middle.
setTimeout(() => platformBrowserDynamic()
  .bootstrapModule(AppModule)
  // Pre-rendered pages start this app late (scripts/lib/boot-loader.js); tell the loader it is ready so a press made meanwhile is repeated.
  .then(() => (window as unknown as { __svReady?: () => void }).__svReady?.())
  .catch(err => console.error(err)));
