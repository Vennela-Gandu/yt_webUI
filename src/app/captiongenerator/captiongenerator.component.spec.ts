import { NO_ERRORS_SCHEMA } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { of, throwError } from 'rxjs';

import { CaptiongeneratorComponent } from './captiongenerator.component';
import { CaptionService } from '../services/caption.service';
import { TeaserService } from '../services/teaser.service';
import { CaptionResult, PlatformCaptionSet } from '../models/caption.model';

function caption(id: string, text: string): CaptionResult {
  return {
    platform: 'Instagram', captionId: id, variationType: 'Creative', caption: text,
    primaryKeywords: ['grow a channel'], relatedKeywords: [], hashtags: ['#growth'], cta: '',
    characterCount: text.length, characterCountWithHashtags: text.length + 9, characterLimit: 2200,
    optimizationScore: 80, scoreBreakdown: [], improvementSuggestions: [], guidelineVersion: '2026.12.1'
  };
}

describe('CaptiongeneratorComponent', () => {
  let component: CaptiongeneratorComponent;
  let fixture: ComponentFixture<CaptiongeneratorComponent>;
  let captionService: jasmine.SpyObj<CaptionService>;

  beforeEach(async () => {
    captionService = jasmine.createSpyObj('CaptionService', ['generate', 'regenerate']);
    const teasers = jasmine.createSpyObj('TeaserService', ['postsIn', 'latestEquipment']);
    teasers.postsIn.and.returnValue(of([]));
    teasers.latestEquipment.and.returnValue(of([]));

    await TestBed.configureTestingModule({
      declarations: [CaptiongeneratorComponent],
      imports: [FormsModule],
      providers: [
        { provide: CaptionService, useValue: captionService },
        { provide: TeaserService, useValue: teasers }
      ],
      schemas: [NO_ERRORS_SCHEMA]
    }).compileComponents();

    fixture = TestBed.createComponent(CaptiongeneratorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('selects all specific platforms (not General) and clears the selection', () => {
    component.selectAll();
    expect(component.selectedPlatforms.size).toBe(5);
    expect(component.isSelected('General')).toBeFalse();
    expect(component.allSelected).toBeTrue();
    component.clearSelection();
    expect(component.selectedPlatforms.size).toBe(0);
  });

  it('unselects every other platform when General is selected', () => {
    component.togglePlatform('Instagram');
    component.togglePlatform('LinkedIn');
    component.togglePlatform('General');
    expect([...component.selectedPlatforms]).toEqual(['General']);
    expect(component.selectionNotice).toContain('unselected');
  });

  it('unselects General when a specific platform is selected', () => {
    component.togglePlatform('General');
    component.togglePlatform('TikTok');
    expect([...component.selectedPlatforms]).toEqual(['TikTok']);
  });

  it('asks the API for 3 captions per platform', () => {
    captionService.generate.and.returnValue(of({ success: true, data: { topic: 't', guidelineVersion: 'v', platforms: [], scoreDisclaimer: '' } }));
    component.topic = 'Grow a channel';
    component.togglePlatform('Facebook');
    component.generateContent();
    expect(captionService.generate.calls.mostRecent().args[0].numberOfCaptions).toBe(3);
  });

  it('does not call the API without a topic and at least one platform', () => {
    component.topic = 'Grow a channel';
    component.generateContent();
    expect(captionService.generate).not.toHaveBeenCalled();
    expect(component.platformsMissing).toBeTrue();
  });

  it('sends every selected platform in display order', () => {
    captionService.generate.and.returnValue(of({ success: true, data: { topic: 't', guidelineVersion: 'v', platforms: [], scoreDisclaimer: '' } }));
    component.topic = 'Grow a channel';
    component.togglePlatform('Twitter (X)');
    component.togglePlatform('Instagram');
    component.generateContent();
    expect(captionService.generate.calls.mostRecent().args[0].platforms).toEqual(['Instagram', 'Twitter (X)']);
  });

  function withResults(): PlatformCaptionSet {
    const set: PlatformCaptionSet = {
      platform: 'Instagram', success: true, guidelineVersion: 'v',
      captions: [caption('a', 'first'), caption('b', 'second'), caption('c', 'third')]
    };
    captionService.generate.and.returnValue(of({ success: true, data: { topic: 't', guidelineVersion: 'v', platforms: [set], scoreDisclaimer: '' } }));
    component.topic = 'Grow a channel';
    component.togglePlatform('Instagram');
    component.generateContent();
    return component.results[0];
  }

  it('regenerates only the requested caption and keeps the others', () => {
    const set = withResults();
    captionService.regenerate.and.returnValue(of({ success: true, data: caption('b', 'brand new') }));
    component.regenerate(set, 1);
    expect(captionService.regenerate.calls.mostRecent().args[0].previousCaption).toBe('second');
    expect(set.captions.map(c => c.caption)).toEqual(['first', 'brand new', 'third']);
  });

  it('keeps the original caption and shows an error when regeneration fails', () => {
    const set = withResults();
    captionService.regenerate.and.returnValue(throwError(() => ({ status: 500, error: { message: 'boom' } })));
    component.regenerate(set, 1);
    expect(set.captions[1].caption).toBe('second');
    expect(component.state('b').error).toBe('boom');
    expect(component.state('b').regenerating).toBeFalse();
  });
});
