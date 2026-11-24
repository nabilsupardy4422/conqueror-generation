export interface ClosingLink {label:string;href:string}
export interface ContactContent {eyebrow:string;heading:string;intro:string;email:string;emailTarget:string;emailNote:string;location:string;reunion:string;social:ClosingLink;mapSrc:string;mapTitle:string;mapLink:string;place:string;region:string}
export interface FooterContent {logo:string;logoAlt:string;brand:string;tagline:string;groups:Array<{title:string;links:ClosingLink[]}>;location:string;arabic:string;copyright:string;credit:string;closing:string}
