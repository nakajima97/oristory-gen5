declare namespace App {
namespace Data {
namespace Character {
export type CharacterCreatePageData = {
story: App.Data.Character.CharacterStoryData,
};
export type CharacterData = {
publicId: string,
name: string,
ageAndAppearance: string | null,
personality: string | null,
goal: string | null,
motivation: string | null,
flaw: string | null,
secret: string | null,
backstory: string | null,
speechStyle: string | null,
memo: string | null,
};
export type CharacterIndexPageData = {
story: App.Data.Character.CharacterStoryData,
characters: App.Data.Character.CharacterListItemData[],
};
export type CharacterListItemData = {
publicId: string,
name: string,
ageAndAppearanceExcerpt: string | null,
};
export type CharacterShowPageData = {
story: App.Data.Character.CharacterStoryData,
character: App.Data.Character.CharacterData,
};
export type CharacterStoryData = {
publicId: string,
title: string,
};
}
namespace Era {
export type EraData = {
description: string | null,
};
export type EraShowPageData = {
story: App.Data.Era.EraStoryData,
era: App.Data.Era.EraData,
};
export type EraStoryData = {
publicId: string,
title: string,
};
}
namespace Location {
export type LocationCreatePageData = {
story: App.Data.Location.LocationStoryData,
};
export type LocationData = {
publicId: string,
name: string,
description: string | null,
};
export type LocationEditPageData = {
story: App.Data.Location.LocationStoryData,
location: App.Data.Location.LocationData,
};
export type LocationIndexPageData = {
story: App.Data.Location.LocationStoryData,
locations: App.Data.Location.LocationListItemData[],
};
export type LocationListItemData = {
publicId: string,
name: string,
descriptionExcerpt: string | null,
};
export type LocationStoryData = {
publicId: string,
title: string,
};
}
namespace Motif {
export type MotifData = {
publicId: string,
name: string,
description: string | null,
};
export type MotifIndexPageData = {
story: App.Data.Motif.MotifStoryData,
motifs: App.Data.Motif.MotifData[],
};
export type MotifStoryData = {
publicId: string,
title: string,
};
}
namespace Reference {
export type ReferenceData = {
publicId: string,
title: string,
author: string | null,
source: string | null,
memo: string | null,
};
export type ReferenceIndexPageData = {
story: App.Data.Reference.ReferenceStoryData,
references: App.Data.Reference.ReferenceData[],
};
export type ReferenceStoryData = {
publicId: string,
title: string,
};
}
namespace RelationshipMap {
export type EndedRelationshipData = {
sourceName: string,
targetName: string,
label: string,
};
export type PresenceChangeData = {
publicId: string,
characterName: string,
type: App.Data.RelationshipMap.PresenceChangeTypeData,
isEffective: boolean,
overriddenBy: App.Data.RelationshipMap.RelationshipMapPositionData | null,
};
export type PresenceChangeTypeData = 'entrance' | 'exit';
export type PresentCharacterData = {
publicId: string,
name: string,
enteredHere: boolean,
};
export type RelationshipChangeData = {
publicId: string,
sourceName: string,
targetName: string,
label: string | null,
isEffective: boolean,
overriddenBy: App.Data.RelationshipMap.RelationshipOverrideData | null,
absentCharacterNames: string[],
};
export type RelationshipData = {
sourcePublicId: string,
targetPublicId: string,
label: string,
changedHere: boolean,
};
export type RelationshipMapCharacterData = {
publicId: string,
name: string,
};
export type RelationshipMapLineData = {
publicId: string,
summary: string,
presenceChangeCount: number,
relationshipChangeCount: number,
sequences: App.Data.RelationshipMap.RelationshipMapSequenceData[],
};
export type RelationshipMapPositionData = {
position: string,
summary: string | null,
};
export type RelationshipMapSceneData = {
publicId: string,
summary: string,
presenceChangeCount: number,
relationshipChangeCount: number,
};
export type RelationshipMapSequenceData = {
publicId: string,
summary: string,
presenceChangeCount: number,
relationshipChangeCount: number,
scenes: App.Data.RelationshipMap.RelationshipMapSceneData[],
};
export type RelationshipMapShowPageData = {
story: App.Data.RelationshipMap.RelationshipMapStoryData,
lines: App.Data.RelationshipMap.RelationshipMapLineData[],
startPresenceChangeCount: number,
startRelationshipChangeCount: number,
selected: App.Data.RelationshipMap.RelationshipMapPositionData,
presentCharacters: App.Data.RelationshipMap.PresentCharacterData[],
absentCharacters: App.Data.RelationshipMap.RelationshipMapCharacterData[],
exitedCharacters: App.Data.RelationshipMap.RelationshipMapCharacterData[],
presenceChanges: App.Data.RelationshipMap.PresenceChangeData[],
relationships: App.Data.RelationshipMap.RelationshipData[],
hiddenRelationshipCount: number,
endedRelationships: App.Data.RelationshipMap.EndedRelationshipData[],
relationshipChanges: App.Data.RelationshipMap.RelationshipChangeData[],
};
export type RelationshipMapStoryData = {
publicId: string,
title: string,
};
export type RelationshipOverrideData = {
position: App.Data.RelationshipMap.RelationshipMapPositionData,
label: string | null,
};
}
namespace Story {
export type StoryDetailData = {
publicId: string,
title: string,
updatedAt: string,
};
export type StoryIndexPageData = {
stories: App.Data.Story.StoryListItemData[],
};
export type StoryListItemData = {
publicId: string,
title: string,
updatedAt: string,
};
export type StoryShowPageData = {
story: App.Data.Story.StoryDetailData,
};
}
namespace Structure {
export type LineData = {
publicId: string,
summary: string,
detail: string | null,
presenceChangeCount: number,
relationshipChangeCount: number,
sequences: App.Data.Structure.SequenceData[],
};
export type SceneData = {
publicId: string,
summary: string,
detail: string | null,
presenceChangeCount: number,
relationshipChangeCount: number,
};
export type SequenceData = {
publicId: string,
summary: string,
detail: string | null,
presenceChangeCount: number,
relationshipChangeCount: number,
scenes: App.Data.Structure.SceneData[],
};
export type StructureShowPageData = {
story: App.Data.Structure.StructureStoryData,
lines: App.Data.Structure.LineData[],
};
export type StructureStoryData = {
publicId: string,
title: string,
};
}
namespace Term {
export type TermData = {
publicId: string,
name: string,
reading: string | null,
description: string | null,
};
export type TermIndexPageData = {
story: App.Data.Term.TermStoryData,
terms: App.Data.Term.TermData[],
};
export type TermStoryData = {
publicId: string,
title: string,
};
}
namespace Theme {
export type ThemeData = {
summary: string | null,
description: string | null,
};
export type ThemeShowPageData = {
story: App.Data.Theme.ThemeStoryData,
theme: App.Data.Theme.ThemeData,
};
export type ThemeStoryData = {
publicId: string,
title: string,
};
}
}
}
declare namespace Illuminate {
export type CursorPaginator<TKey, TValue> = {
data: TKey extends string ? Record<TKey, TValue> : TValue[],
links: {
url: string | null,
label: string,
active: boolean,
}[],
meta: {
path: string,
per_page: number,
next_cursor: string | null,
next_page_url: string | null,
prev_cursor: string | null,
prev_page_url: string | null,
},
};
export type CursorPaginatorInterface<TKey, TValue> = Illuminate.CursorPaginator<TKey, TValue>;
export type LengthAwarePaginator<TKey, TValue> = {
data: TKey extends string ? Record<TKey, TValue> : TValue[],
links: {
url: string | null,
label: string,
active: boolean,
}[],
meta: {
total: number,
current_page: number,
first_page_url: string,
from: number | null,
last_page: number,
last_page_url: string,
next_page_url: string | null,
path: string,
per_page: number,
prev_page_url: string | null,
to: number | null,
},
};
export type LengthAwarePaginatorInterface<TKey, TValue> = Illuminate.LengthAwarePaginator<TKey, TValue>;
}
declare namespace Spatie {
namespace LaravelData {
export type CursorPaginatedDataCollection<TKey, TValue> = Illuminate.CursorPaginator<TKey, TValue>;
export type PaginatedDataCollection<TKey, TValue> = Illuminate.LengthAwarePaginator<TKey, TValue>;
}
}
