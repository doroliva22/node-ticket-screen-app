import express, { Router } from 'express';
import path from 'path';

interface Options {
  port: number;
  // routes: Router;
  public_path?: string;
}

export class Server {

  public readonly app = express();
  private readonly publicPath: string;
  // private readonly routes: Router;

  constructor(options: Options) {
    const { public_path = 'public' } = options;
    this.publicPath = public_path;
    // this.routes = routes;

    this.configure();
  }

  private configure() {

    //* Middlewares
    this.app.use(express.json());
    this.app.use(express.urlencoded({ extended: true }));

    //* Public Folder
    this.app.use(express.static(this.publicPath));

    //* Routes
    // this.app.use(this.routes);

    //* SPA /^\/(?!api|ws).*/
    this.app.get(/^\/(?!api|ws).*/, (req, res) => {
      const indexPath = path.resolve(__dirname, '../../../', this.publicPath, 'index.html');
      res.sendFile(indexPath);
    });

  }

  public setROutes(router: Router) {
    this.app.use(router);
  }


}
