// Local responsive and booking checks in macOS WebKit, without a server or a window.
#import <Cocoa/Cocoa.h>
#import <WebKit/WebKit.h>

static const CGSize sizes[] = {{390,844}, {1440,900}, {320,720}, {768,1024}};
static NSString *script = [NSString stringWithUTF8String:R"JS(
const check = (condition, what) => { if (!condition) throw new Error(what) }
const el = selector => document.querySelector(selector)
const all = selector => Array.from(document.querySelectorAll(selector))
const get = selector => el(selector).textContent.replace(/\s+/g,' ').trim()
const click = selector => el(selector).click()
const fit = () => check(document.documentElement.scrollWidth <= innerWidth+1, 'page wider than the viewport')
const wait = ms => new Promise(resolve=>setTimeout(resolve, ms))
await document.fonts.ready
await Promise.all([...document.images].map(i=>{i.loading='eager'; return i.decode()}))
check(document.fonts.check('16px "Public Sans"'), 'font')
check(all('h1').length===1, 'main heading')
fit()
const editSeats = () => click('[data-delta="1"]')
if (el('.home')) {
  check(all('.course-open').length === 2, 'course cards')
  if (innerWidth < 480 && el('.ts-fold')) {
    click('.menu .ts-fold')
    check(el('.menu .ts-routes').getBoundingClientRect().height > 0, 'menu')
    click('.menu .ts-fold')
  }
  click('#zutaten summary')
  check(get('details[open]').includes('Ricotta'), 'pantry')
  editSeats()
  check(get('.planner [data-sum]') === '204 €', 'planner price')
  check(el('[data-plan-link]').href.includes('plaetze=3'), 'planner link')
} else if (el('.calendar')) {
  editSeats()
  check(get('[data-results]') === '6 Termine für 2 Plätze','free dates')
  click('input[value="wien"]')
  const links = all('.slot:not([hidden]) a:not([hidden])')
  check(links.length === 3, 'filters')
  check(links[1].href.endsWith('wiener-klassiker.html?termin=2027-02-06&plaetze=2'), 'seat and day transfer')
} else {
  const pasta = !!el('[data-course="pasta"]')
  const cost = pasta ? '136 €' : '164 €'
  editSeats()
  click(pasta?'[value="2027-01-23"]':'[value="2027-02-06"]')
  check(get('.total [data-total]') === cost, 'total')
  click('[data-ingredients-link]')
  check(el('details').open, 'ingredients')
  const expected = pasta ? 'Blattspinat' : 'Kalbfleisch'
  check(get('details').includes(expected), 'course ingredients')
  click('[data-prepare]')
  check(el('dialog').open, 'preview opens')
  check(get('dialog [data-total]') === cost, 'dialog total')
  check(get('dialog [data-seats-text]') === '2 Plätze','dialog seats')
  check(get('dialog [data-date-text]').includes(pasta?'23. Jänner':'6. Februar'), 'date')
  check(get('dialog .ingredients').includes(expected), 'preview ingredients')
  check(el('.review-body').scrollWidth <= el('.review-body').clientWidth+1, 'preview width')
  click('[data-simulate]')
  check(get('dialog h2') === 'Anfrage simuliert', 'simulation')
  const closed = new Promise(resolve=>el('dialog').addEventListener('close',resolve,{once:true}))
  click('[data-edit]')
  await closed
  check(!el('dialog').open, 'preview closes')
  check(document.activeElement===el('[name="termin"]:checked'), 'editing returns to the date')
  check(get('.total [data-total]') === cost, 'restored choice')
  click('[data-view="1"]')
  await wait(100)
  check(el('[data-view="1"]').getAttribute('aria-pressed')==='true','gallery')
}
fit()
return innerWidth
)JS"];

@interface Check : NSObject <WKNavigationDelegate>
@end
@implementation Check {
    unsigned index;
    WKWebView *view;
    NSArray<NSString *> *pages;
    NSURL *folder;
}
- (instancetype)init {
    if ((self = [super init])) {
        pages = @[@"index.html", @"termine.html", @"pasta-von-hand.html", @"wiener-klassiker.html"];
        folder = [NSURL fileURLWithPath:@"site" isDirectory:YES].absoluteURL;
    }
    return self;
}
- (void)next {
    if (index == pages.count * (sizeof(sizes)/sizeof(*sizes))) {
        puts("WebKit passed for all four pages.");
        exit(0);
    }
    if (!(index % pages.count)) {
        WKWebViewConfiguration *config = [[WKWebViewConfiguration alloc] init];
        config.websiteDataStore = WKWebsiteDataStore.nonPersistentDataStore;
        const CGSize size = sizes[index/pages.count];
        view = [[WKWebView alloc] initWithFrame:CGRectMake(0,0,size.width,size.height) configuration:config];
        view.navigationDelegate = self;
    }
    NSURL *url = [folder URLByAppendingPathComponent:pages[index%pages.count]];
    [view loadFileURL:url allowingReadAccessToURL:folder];
}
- (void)webView:(WKWebView *)webView didFinishNavigation:(WKNavigation *)navigation {
    [webView callAsyncJavaScript:script arguments:@{} inFrame:nil inContentWorld:WKContentWorld.pageWorld
      completionHandler:^(id result, NSError *error) {
        const CGFloat width = sizes[self->index/self->pages.count].width;
        NSString *page = self->pages[self->index%self->pages.count];
        if(error || ![result isKindOfClass:NSNumber.class] || [result intValue] != width) {
            NSLog(@"Failed %gpx, %@, width %@, %@",width,page,result,error);
            exit(1);
        }
        printf("Passed %gpx, %s\n", width, page.UTF8String);
        self->index++;
        [self next];
      }];
}
- (void)webView:(WKWebView *)webView didFailNavigation:(WKNavigation *)n withError:(NSError *)e {
    NSLog(@"Failed loading document %@",e); exit(1);
}
- (void)webView:(WKWebView *)webView didFailProvisionalNavigation:(WKNavigation *)n withError:(NSError *)e {
    NSLog(@"Failed opening document %@",e); exit(1);
}
@end

int main(void) {
    @autoreleasepool {
        [NSApplication.sharedApplication setActivationPolicy:NSApplicationActivationPolicyProhibited];
        __attribute__((objc_precise_lifetime)) Check *suite = [[Check alloc] init];
        [suite next];
        dispatch_after(dispatch_time(DISPATCH_TIME_NOW, 60 * NSEC_PER_SEC), dispatch_get_main_queue(), ^{
            fputs("WebKit timed out.\n", stderr); exit(1);
        });
        [NSApp run];
    }
}
