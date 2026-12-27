import { platformBrowserDynamic } from '@angular/platform-browser-dynamic';
import { AppModule } from './app/app.module';

platformBrowserDynamic()
  .bootstrapModule(AppModule)
  // Pre-rendered pages start this app late (scripts/lib/boot-loader.js); tell the loader it is ready so a press made meanwhile is repeated.
  .then(() => (window as unknown as { __svReady?: () => void }).__svReady?.())
  .catch(err => console.error(err));
