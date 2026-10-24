import { Injectable, Inject, PLATFORM_ID } from "@angular/core";
import { PostService } from "../post.service";
import { ActivatedRouteSnapshot } from "@angular/router";
import { isPlatformServer } from '@angular/common';
import { forkJoin, of } from 'rxjs';
import { tap, catchError, map } from 'rxjs/operators';
import { SeoService } from '../services/seo.service';
import { postCategoriesOf } from '../utils/post-categories.util';

@Injectable({ providedIn: 'root' })
export class PostResolver {

  constructor(private service: PostService,
    @Inject(PLATFORM_ID) private platformId: Object,
    private seo: SeoService) { }

  resolve(route: ActivatedRouteSnapshot) {
    const id = Number(route.paramMap.get('id'));

    return forkJoin({
      // publishedOnly: a scheduled post is answered as not found until its time.
      post: this.service.getPostById(id, true),
      // For the names of the post's categories. The page requests this list
      // for its sidebar anyway, and PostService caches it, so it costs no
      // extra request. Without it the post still shows, just without them.
      categories: this.service.getCategories('blog').pipe(catchError(() => of([])))
    }).pipe(
      map(({ post, categories }) =>
        post ? { ...post, categories: postCategoriesOf(post, categories) } : post),
      tap(post => {
        // Title and description during SSR, so they land in the
        // server-rendered HTML rather than only after hydration. The
        // BlogPosting JSON-LD is built from the same post by
        // AppComponent.postSchema once the route resolves.
        if (isPlatformServer(this.platformId) && post) {
          this.seo.setPageMeta(
            `${post.title} | YT Creator`,
            post.shortDescription,
            post.title
          );
        }
      }),
      // If the post cannot be loaded, the page renders nothing. It must never
      // fall back to placeholder text: the Article JSON-LD published alongside
      // it would tell search engines that a real URL holds an article which
      // does not exist.
      catchError(() => of(null))
    );
  }
}
