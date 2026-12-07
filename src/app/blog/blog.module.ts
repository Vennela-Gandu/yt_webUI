import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { SharedModule } from '../shared/shared.module';
import { publicOnly } from '../shared/public-only';
import { BlogComponent } from './blog.component';
import { PostDetailComponent } from '../post-detail/post-detail.component';
import { BlogListResolver } from '../services/blog-list.resolver';
import { PostResolver } from '../services/post.resolver';

// /blog, its categories and articles, loaded when first opened. /admin/blog
// loads it too: BlogComponent shows edit buttons when the URL starts with
// /admin, and there the list resolver stands aside (see publicOnly).
const routes: Routes = [
  {
    path: '',
    component: BlogComponent,
    data: { schema: 'bloglist' },
    resolve: { blogs: publicOnly(BlogListResolver) }
  },
  {
    // /blog/<category>. A post is /blog/<title>/<id>, one segment longer,
    // so the two never match the same URL.
    path: ':slug',
    component: BlogComponent,
    resolve: { blogs: publicOnly(BlogListResolver) },
    // The component titles the page after the category it shows; the
    // CollectionPage JSON-LD is named after that title.
    data: { meta: 'component', schema: 'bloglist' }
  },
  {
    path: ':title/:id',
    component: PostDetailComponent,
    resolve: { post: PostResolver },
    // The component titles the page after the article (PostDetailComponent
    // .setPost), including when a Read Next or Related link opens another.
    data: { schema: 'post', ogType: 'article', meta: 'component' }
  }
];

@NgModule({
  declarations: [BlogComponent, PostDetailComponent],
  imports: [SharedModule, RouterModule.forChild(routes)]
})
export class BlogModule { }
