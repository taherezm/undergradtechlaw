# The Constitutional Limits of Automated Affect Recognition: Evaluating Emotional Inference in Institutional Decision-Making

Taher Ezmerli, Harun Bilici, Ibrahim Nazer

## Abstract

This article argues that institutions should not be allowed to use Automated Affect Recognition, which infers emotion from video of a person’s face, in decisions about people. The most invasive systems detect involuntary changes an observer might miss, and institutions may treat the resulting emotion label as evidence of deception. A system can reproduce its annotators’ judgments without reliably identifying what the person feels. Even a flawless system, however, would wrong the person it reads. Autonomy, as this article uses the term, is a person’s ability to decide how much of her inner life others see, and the technology is built to make that decision superfluous. Consent cannot remedy the harm, because in settings like hiring and policing it is neither free nor informed. When the government collects sub-perceptual telemetry, it conducts a Fourth Amendment search, on reasoning that extends *Kyllo v. United States* from the home to the body, and the resulting flag can neither establish nor contribute to reasonable suspicion or probable cause. Private employers, however, fall outside these limits, and existing statutes either treat a signed release as sufficient, as does Illinois, or ban the practice at work but not in policing, as in the European Union and California. The article therefore proposes a statute barring the technology from decisions about people who cannot freely refuse, by employers and the government alike.

## Introduction

Software can estimate a person’s heart rate from ordinary video of their face, without touching them, and without their knowing it. Systems that combine this signal with facial movements too small or too brief for an observer to see claim to report what a person feels and, from that, whether they are being deceptive. This article refers to the technology as Automated Affect Recognition (hereafter AAR).

Institutions, then, should not be allowed to use AAR in decisions about the people it reads. Section I explains how AAR works and why the science does not support its inferences. Section II explains why even an accurate reading can violate autonomy and why consent may not surmount them all. Section III argues that when the government collects AAR data, it conducts a Fourth Amendment search, on reasoning that extends *Kyllo v. United States* from the home to the body,[^1] and that an AAR flag cannot supply the suspicion a stop or search requires. Section IV turns to statutes, which must fill the gaps the Constitution leaves, and proposes one that bars AAR wherever a person cannot freely refuse.

## I. Technical Foundations of Automated Affect Recognition

AAR converts video of a human face into a statement about what that person is feeling, and it does so through a sequence of machine-learning operations. The system extracts spatial and temporal features from the face, reads sub-perceptual physiological signals from the skin, maps those data onto a taxonomy of facial muscle movements, and only then classifies the result as an emotion. Each step adds a layer of inference.

Standard video is first fed into a convolutional neural network (hereafter CNN), which slides small, learned filters across each frame’s grid of pixel intensities. Successive layers respond to increasingly complex features, from edges to the textures and structures of the face.[^2] Some newer systems instead use a vision transformer, which treats patches of each frame much as a language model treats the words of a sentence.[^3]

A single frame, of course, cannot capture an expression that comes and goes. Researchers studying involuntary “micro-expressions” have proposed defining them as facial movements lasting less than 500 milliseconds in total.[^4] To register movements that brief, the network is paired with a temporal model, such as a recurrent neural network (hereafter RNN), which processes frames in sequence and so tracks how pixels shift over time.[^5]

The most invasive systems go beyond visible expression to signals that largely escape the naked eye. The first is micro-movement. Optical flow, a technique that estimates how far and in what direction each region of an image moves between frames,[^6] lets a system detect small displacements of the skin produced by individual facial muscles, such as the corrugator supercilii, which lowers the brow, or the zygomaticus major, which pulls the corners of the mouth upward.[^7]

The second is remote photoplethysmography (hereafter rPPG). With each heartbeat, the capillaries of the face briefly fill with blood, and because hemoglobin absorbs green light strongly, the skin reflects slightly less green light with every pulse. By tracking those fluctuations in pixel color, software can estimate a person’s heart rate and respiration rate from video alone; in 2008, researchers captured the signal from more than a meter away using only ambient light and a consumer-grade digital camera.[^8] A patent held by Q.ai describes the same convergence of signals, stating that facial skin micromovements may be used to determine an individual’s heart rate or respiration rate and their interpretation may include their emotional state.[^9] The patent establishes only what its holder claims.

Before assigning an emotion, many systems translate these pixel shifts into the Facial Action Coding System (hereafter FACS), an anatomical taxonomy that breaks facial behavior into discrete muscle movements called Action Units (AUs).[^10] AU4, for example, is the “brow lowerer,” and AU6 is the “cheek raiser.”[^11] Other systems skip this step and map pixels directly to emotion, relying on hidden features that correspond to no anatomical category and that even their designers cannot readily inspect.

In the network’s final layer, a classification function, typically a “softmax” output, converts the network’s final scores, which reflect the AUs and physiological signals, into a probability distribution across a fixed set of labels, assigning, for instance, 0.72 to “fear” and 0.18 to “stress.”[^12]

How does a network learn that AU1 (the “inner brow raiser”) plus AU4 plus an elevated pulse means fear, then? In supervised learning, human annotators label large sets of images and videos with categories such as “fear” or “anger,” and the network adjusts its internal weights until its outputs match those labels.[^13] The labels are the system’s only ground truth. Even the accuracy of automated facial coding is measured against human coders’ judgments, which may themselves be mistaken, and that accuracy drops substantially for images captured in everyday, uncontrolled settings.[^14]

Grant that a model such as this reproduces its labels with high accuracy. Does it then follow that the system reads emotion? A prediction of fear counts as correct whenever it matches their judgment, even if the person felt no fear. Whether those judgments reliably track what a person feels is a question of construct validity, and agreement with the annotators cannot settle it. In a 2019 review, psychologist Lisa Feldman Barrett and her coauthors concluded that the evidence does not strongly support the common view that emotions can be reliably and specifically read from the face.[^15] What a network treats as ground truth is, then, a set of human assumptions about what fear may look like. As Barrett and her coauthors put it, such technology “detects facial movements, not emotional expressions.”[^16]

A model trained only on facial and physiological inputs learns which inputs tend to accompany which labels, and that correlation says nothing about cause. Nothing in such a model distinguishes the fear of a suspect hiding something from the fear of an innocent individual with an anxiety disorder, nor could it, since what separates the two is the reason for the fear. The system infers an emotion from the face, and the institution relying on it infers intent or guilt from that emotion.

## II. Ethical Harms to Autonomy and the Limits of Consent

Institutions have legitimate reasons to want to know whether an applicant is honest or whether a traveler poses a threat to a country. Those reasons are *pro tanto*, however, and the question then becomes whether they justify reading signals that a person cannot control and, for the most part, cannot even perceive. A camera records what a person shows the world, whereas AAR is built to recover what that person did *not* choose to show. That difference produces a restriction on autonomy in ways that ordinary surveillance does not.

Autonomy, normatively, includes a gap between what a person feels and what that person shows. Consider this hypothetical. An applicant sits for a recorded video interview for a job she needs. She is nervous and knows it; she slows her answers down and keeps her expression neutral. Without telling her, the employer runs the recording through an AAR system, which flags her as “stressed” and “possibly deceptive” on the basis of micro-expressions and pulse changes she could neither see nor stop. Assume that she answered every question truthfully. Striving to look calmer than she feels is simply an act of self-presentation; nothing in it is dishonest.

Autonomy, as this article uses this term, is a person’s ability to decide how much of their inner life others get to see, and to act on that decision. The common law, on Warren and Brandeis’s account, recognizes this. In 1890, Samuel Warren and Louis Brandeis wrote that “the common law secures to each individual the right of determining, ordinarily, to what extent his thoughts, sentiments, and emotions shall be communicated to others.” Outside the witness stand, they explained, a person “can never be compelled to express them,” and “even if he has chosen to give them expression, he generally retains the power to fix the limits of the publicity which shall be given them.”[^17] The principle at work, in their view, was “not the principle of private property, but that of an inviolate personality.”[^18] Warren and Brandeis were writing chiefly about publication; that is, about what others may do with expressions a person has already made. Extending their principle to inferences drawn from expressions a person never made is the step taken here, though a short one.

Julie Cohen argues that “privacy shelters dynamic, emergent subjectivity from the efforts of commercial and government actors to render individuals and communities fixed, transparent, and predictable.”[^19] Privacy, she continues, is “shorthand for breathing room to engage in the processes of boundary management that enable and constitute self-development.”[^20] Joseph Raz wrote that “the ruling idea behind the ideal of personal autonomy is that people should make their own lives,”[^21] and Daniel Susser, Beate Roessler, and Helen Nissenbaum describe autonomy as “an individual’s capacity to make meaningfully independent decisions.”[^22] The application to AAR is an inference from these accounts. Deciding how much fear to let an interviewer see counts as a meaningfully independent decision, and most individuals make it many times a day.

AAR is built to take this decision away, or, more precisely, to render it superfluous. These systems track micro-expressions that last only a fraction of a second, and they pull pulse signals from ordinary video by measuring how blood flow changes the color of the skin.[^23] Of course, an applicant cannot rehearse the way the capillaries of their face fill with each heartbeat. AAR bypasses conscious self-regulation, instead reading involuntary skin and muscle telemetry. Warren and Brandeis’s individual could not be compelled to express his emotions; AAR has no need to compel anything on this account, because it reads the body around whatever the person chooses to say.

HireVue’s hiring software did something close to this. HireVue, a video interviewing vendor, used algorithms that assigned traits and qualities to applicants’ facial expressions until it discontinued the feature in March 2020. Its chief data scientist later explained that “facial muscle movements, like furrowing one’s brow or smiling, were previously evaluated.”[^24] The report establishes that applicants’ facial movements were scored; it does not establish that the scores were emotion labels. Even so, an applicant who worked to appear composed was being evaluated on movements they could not fully control.

Susser, Roessler, and Nissenbaum explain that people do not feel constantly manipulated because “we can usually reflect on, understand, and account for [external] influences [...] When the influence is hidden, however, that process is undermined.”[^25] Their argument concerns manipulation, and AAR does not manipulate anyone. The extension, then, rests on a structural similarity, namely that in both cases a person cannot respond to what she cannot see. The applicant never sees the flag, so they cannot contest it or explain that she was nervous because she needed that job. The employer, qua employer, may ask them questions. It does not follow that their pulse is used as contextual data as part of their answer.

A proponent of AAR could object that people read, and have always read, each other’s faces. A presumption can be granted that an interviewer notices a shaky voice; call this the observation objection. If observation of emotion does no wrong when a person sees it, the objection goes, it does no wrong when a machine does it. An interviewer who noticed the applicant’s nervousness, after all, has formed the same impression the system reported.

Grant the premise; people *do* read faces, and an impression that someone seemed nervous is part of ordinary life. Does it follow that AAR is observation? AAR differs from observation in four respects, each of which bears on autonomy. It reaches signals that ordinary observation misses, since the skin micro-movements and blood-flow changes it measures largely escape the naked eye.[^26] It runs at scale and without fatigue; its output carries the authority of a number, so that an interviewer’s impression can be questioned while a report that the applicant registered “fear: 0.72” looks like an empirical measurement. And it works out of view, since a person read by AAR cannot see which signals were captured or what they were taken to mean. An observer works only with what is visible, so the observation leaves a person’s autonomy largely intact.

This was anticipated by Justice Brandeis: dissenting in *Olmstead v. United States,* he warned that “advances in the psychic and related sciences may bring means of exploring unexpressed beliefs, thoughts and emotions.”[^27] The framers of the Constitution, in his words, “sought to protect Americans in their beliefs, their thoughts, their emotions and their sensations.”[^28] Brandeis, of course, was writing in dissent, and the passage does not itself establish how far the Fourth Amendment reaches.[^29] The premise this article draws from the dissent is that a person’s choice to leave an emotion unexpressed deserves protection even when others have the means to surmise it from their face.

Whether or not AAR’s inferences are accurate is completely independent of a restriction on autonomy, however. A flawless system would still undermine a person’s autonomy, because it would read what the person did not choose to show. AAR systems are not flawless, however, and the distinction between their inferences and what a person *actually* feels may amount to mischaracterization.

The common view, as Barrett and her coauthors remark, “influences legal judgments, policy decisions, national security protocols, and educational practices.”[^30] The evidence they reviewed showed that people do sometimes smile when happy or scowl when angry more often than chance would predict. But how people express emotion “varies substantially across cultures, situations, and even across people within a single situation,” and a configuration of facial movements, “such as a scowl, often communicates something other than an emotional state.”[^31] The review did not test any particular product, so what follows for AAR is an inference, though a modest one. A system that treats the common view as true interpolates its errors into its premises.

Lauren Rhue’s study adds another problem, namely that the errors fall unevenly. Rhue compared how two commercial services, Face++ and Microsoft’s Face API, read the emotions of professional basketball players in publicly available photographs. “Both services interpret black players as having more negative emotions than white players.”[^32] Rhue studied photographs of athletes. Whether hiring or policing decisions built on such outputs inherit the disparity is a further question, one the study did not test but gives some fundamental reason to expect. The cost of a wrong inference, moreover, falls on the person misread. It is, in effect, a great negative externality.

Microsoft has conceded part of the problem, however. In 2022, it announced that it was “retiring capabilities that infer emotional states and identity attributes,” explaining that experts inside and outside the company had highlighted “the lack of scientific consensus on the definition of ‘emotions.’”[^33] The announcement reports one vendor’s conclusion about its own products. It cannot settle whether every AAR system fails, but it does show that a company that built these tools shares the doubt raised on this account. The applicant, then, is exposed twice, once when the system extracts what she did not choose to show, and again when it reports an inference about her that is false.

The usual answer to a privacy harm is, of course, notice and consent. If a person consents to the analysis, the thinking goes, their autonomy has been respected. Daniel Solove calls this approach “privacy self-management.” In his words, “privacy self-management takes refuge in consent,” and “consent legitimizes nearly any form of collection, use, or disclosure of personal data.” Yet the approach “does not provide people with meaningful control over their data.”[^34] Solove’s critique concerns notice and consent generally, and it applies to AAR with particular force. Now reconsider the earlier hypothetical. Assume the employer disclosed the AAR analysis before the interview, and the applicant clicked “I agree.” Grant that she consented. However, for consent to carry the weight the consent model places on it, it must be free, meaning she could refuse *without* *losing* something she cannot afford to lose, and it must be informed, meaning she understood what she was consenting to. Consent to AAR, in such a case, achieves neither.

Consent fails the first condition because of power. The applicant consented qua applicant, that is, as someone who needed the job. The settings in which AAR matters most, hiring and law enforcement among them, are settings in which institutions hold disproportionate power. Illinois’s Biometric Information Privacy Act (hereafter BIPA) displays this. Its definition of a valid “written release” includes, “in the context of employment, a release executed by an employee as a condition of employment.”[^35] The statute, that is to say, treats a release an employee executes as a condition of employment as satisfying the same requirement that informed written consent satisfies. Consent fails the second condition because of information. Even a free choice would not be an informed one, since the applicant cannot know which signals will be captured or what they will be taken to mean, and the research on facial expression gives little reason to trust whatever meaning the system assigns to them.

The objection to consent is, then, narrower than it may seem. Consent supplies a *pro tanto* reason in favor of an analysis, and a system that analyzes an individual without sufficiently asking is worse than one that asks first. Contra the consent model, however, that reason is outweighed here, because consent does not change what effectively happens next; the institution still extracts what the individual did not choose to show, and it still acts on an inference that may be false. Consent, so understood, does not, in this model, retain autonomy.

## III. Constitutional Limits on Government Use

Whether the government may take the measurement is a question about searches, and whether it may act on the inferences is a question about suspicion and evidence.[^36] This article argues that the measurement is a search and that the inferences, as the science now stands, cannot supply the suspicion that a stop or a search requires.

The government’s strongest reply begins with the face; what a person knowingly exposes to the public, the Court said in *Katz v. United States,* “is not a subject of Fourth Amendment protection.”[^37] *United States v. Dionisio* extended this to the sound of the voice, which no one can expect to keep from others, the Court reasoned, “any more than he can reasonably expect that his face will be a mystery to the world.”[^38] Of course, a camera at an airport checkpoint records only what anyone standing there could see, and so, the argument runs, software that analyzes the recording searches nothing. If we grant the premise that the face is public, and a traveler cannot expect strangers *not* to look at it, then is her pulse, too, public? AAR is vested in the face only qua instrument, as a surface through which it reads the blood that fills the capillaries with each heartbeat and muscle movements too small or too brief for an observer to see.[^39]

*Kyllo v. United States* answers a congruent question. The thermal imager in that case detected only heat radiating from the outside of a house, but the Court refused to let that fact decide the case, calling the reasoning that would make it decisive a “mechanical interpretation of the Fourth Amendment.”[^40] It held that using sense-enhancing technology to obtain information about a home’s interior that could not otherwise be had without physical intrusion is a search, at least where the technology is “not in general public use.”[^41] Remote photoplethysmography works the same way on the body; the camera captures only light reflected from the skin, and from that light the software recovers a heart rate that an observer could not ordinarily learn without touching the person or fixing a sensor to them.[^42] *Kyllo v. United States*, of course, concerned the home, and a face is not a home. Carrying its reasoning to the body is this article’s extension, and the Court’s cases on the body support it.

In *Skinner v. Railway Labor Executives’ Ass’n,* the Court held that collecting bodily samples was a search, and it described “the ensuing chemical analysis of the sample to obtain physiological data” as “a further invasion of the tested employee’s privacy interests,”[^43] because such analysis “can reveal a host of private medical facts.”[^44] *Skinner* shows that analyzing physiological data is an invasion in its own right. It does not show that analysis alone is a search when nothing has been taken from the body, and AAR takes nothing. *Kyllo v. United States* answers that difficulty in part, since the imager there took nothing from the house either. What *Kyllo v. United States* leaves open is whether information carried into public keeps any protection, and *Carpenter v. United States* holds that it *can.* The government searched, the Court held, when it obtained records of a person’s movements from his wireless carrier, though the records belonged to the carrier and the movements had been made in public, because “a person does not surrender all Fourth Amendment protection by venturing into the public sphere.”[^45] It follows, on a narrow reading of these cases, that when the government uses a device to recover physiological information that a person’s appearance does not reveal to an ordinary observer, it searches, and the search is presumptively unreasonable without a warrant.[^46]

Now, the government has one more pertinent reply from *Kyllo v. United States.* Apple’s Face ID already reads its users’ faces, and in January 2026 Apple acquired Q.ai, a startup that develops technology for reading facial movements and whose patent describes using them to detect a person’s emotional conditions.[^47] If such devices came into general public use, *Kyllo v. United States’* protection would lapse; the consumer products read their owners’ faces at the owners’ request. The question is whether the public commonly uses a device to learn the information at issue about other people, since only then would a person have reason to expect that others may learn it about them.[^48]

The inferences raise a different question. What may the government do once an AAR system flags a person as fearful or deceptive? To stop someone, an officer must “be able to point to specific and articulable facts” that, with rational inference from them, reasonably warrant the intrusion.[^49] Nervousness can be such a fact. *Illinois v. Wardlow* recognizes that “nervous, evasive behavior is a pertinent factor in determining reasonable suspicion,”[^50] and the government will say that a flag simply measures nervousness more precisely than an officer can. Nervousness, however, is a *pro tanto* reason for suspicion, and can be weak. In *United States v. Wood,* the Tenth Circuit gave the driver’s nervousness little weight under the circumstances,[^51] and with reason, since innocent people are nervous around law enforcement as well.

The closest model for an alert the officer did not perceive himself is, of course, the drug dog. In *Florida v. Harris,* the Court held that if “a bona fide organization has certified a dog after testing his reliability in a controlled setting, a court can presume (subject to any conflicting evidence offered) that the dog’s alert provides probable cause to search.”[^52] The presumption rests on the controlled setting, since the Court regarded “controlled testing environments” as the better measure of a dog’s reliability, and in such tests the testers know whether drugs are present.[^53] Could an AAR system, then, be certified the same way? A drug-dog test has a fact of the matter, because the drugs are either in the container or not. An AAR benchmark has little to no comparable fact. Its answer key is a set of labels assigned by people looking at faces. In FER+, a benchmark built by Microsoft researchers, ten crowd workers labeled each image.[^54] A system certified against such a benchmark has shown that it agrees with strangers about how faces look. It has not shown that it detects fear, still less that fear indicates guilt.[^55] It follows that an AAR flag can neither establish reasonable suspicion or probable cause nor tip a close case toward either, since a factor contributes to the totality of the circumstances only through its relation to the fact in question, and for AAR that relation has not yet been shown.

The Fifth Amendment offers less protection than one might expect. *Schmerber v. California* held that the privilege reaches only evidence “of a testimonial or communicative nature,”[^56] and *Pennsylvania v. Muniz* held that requiring a suspect to reveal “the physical manner in which he articulates words” does not, “without more,” compel a testimonial response.[^57] Again, a covert scan at a checkpoint compels nothing, so the privilege does not reach it, and the scan is left to the Fourth Amendment. The harder case is AAR run during custodial interrogation, with software scoring a suspect’s face after each question. There the system reads their physiological response to an accusation as their answer to it, which is close to the lie-detector case *Schmerber v. California* set apart as possibly “essentially testimonial.”[^58] Even there, though, the privilege yields only a rule of exclusion. A plurality in *Chavez v. Martinez* reasoned that the Self-Incrimination Clause is violated only by use “in a criminal case,” which “at the very least requires the initiation of legal proceedings.”[^59] On that view, the Fifth Amendment would at most keep the scores out of trial.

In the case that AAR output reached a trial, Rule 702 would likely keep it from the jury.[^60] In *United States v. Scheffer,* the Court upheld a ban on polygraph evidence in courts-martial, reasoning that “there is simply no consensus that polygraph evidence is reliable,”[^61] and the research does not support reading emotion reliably from the face, either.[^62] The trouble lies earlier. Rule 1101(d)(3) provides that the rules, except those on privilege, do not apply to issuing a warrant or deciding bail.[^63] An AAR score could therefore reach a magistrate deciding a warrant or bail without ever facing Rule 702, and that is why the rule on suspicion must do the work. None of these limits reaches a private employer, which is bound by neither Amendment, so an applicant screened by one must look to statute.

## IV. Statutory Limits on Automated Affect Recognition

The constitutional limits leave two gaps. A warrant permits what it limits, so a government that obtains one may still take the measurements, and the Constitution does not reach a private employer at all.[^64] Only legislation can close those gaps, and the statutes that exist follow one of two models. The first lets a person consent to being read, and the second forbids the reading.

Illinois’s BIPA is the leading example of the first; a private entity may not collect a “biometric identifier,” a term that includes a “scan of hand or face geometry,” without notice and a written release, and in employment the release may be a condition of the job.[^65] The statute does not reach government at all, since its definition of “private entity” excludes state and local agencies, and it is built around identification, defining “biometric information” as information “used to identify an individual.”[^66] HireVue’s own BIPA litigation turned on whether its software scanned applicants’ face geometry; what the software concluded about them was not at issue.[^67] A system that reads a pulse from the color of the skin and labels it as fear may identify no one, and so may fall outside the statute entirely.

Additionally, as the second model, the European Union’s AI Act prohibits the use of AI systems to “infer emotions of a natural person in the areas of workplace and education institutions, except where the use of the AI system is intended to be put in place or into the market for medical or safety reasons.”[^68] The recitals rest the ban on “serious concerns about the scientific basis” of such systems and on “the imbalance of power in the context of work or education,” which are the two failures this article has traced.[^69] Moreover, California’s AB 1883, which takes effect in 2027, bars most employers, public ones included, from using AI surveillance tools to recognize or infer a worker’s emotional state, again with an exception for safety.[^70] Neither ban reaches police or border agents reading members of the public. The AI Act classifies law-enforcement and border systems used “as polygraphs or similar tools” as high-risk, which subjects them to safeguards but does not forbid them.[^71]

What would a better statute look like? It should ban AAR in hiring and in other settings where people cannot freely refuse, and a signed release should not change that. It should cover any system that infers emotion, whether or not the system identifies anyone. It should also apply to the government, so that an AAR flag cannot be used to justify a stop, a search, a warrant, or a bail decision.[^72] Individuals harmed by a violation should be able to sue, as they can under BIPA.[^73] Narrower exceptions for medical care and safety can, of course, remain.

## Concluding Remarks

AAR should not be allowed in decisions regarding the person in front of the camera. It takes what she did not show, reading a pulse and muscle movements that she can neither perceive nor control, and it reports an inference about her that the science does not support. She is exposed twice, and her signature on a release removes *neither* exposure. The Constitution already blocks much of the government’s use of AAR. Measuring her is a search that ordinarily requires a warrant, and an AAR flag cannot yield the suspicion that a stop or a search requires.

The applicant in the earlier hypothetical slowed her answers and kept her expression neutral, and nothing in that was inherently dishonest. A warrant requirement protects that choice from the government only until the warrant is issued, and a release protects it from an employer only insofar as she can afford to refuse. Prohibition is the only rule that protects the choice itself. Legislatures should enact a prohibition that binds employers and government alike.

[^1]: *Kyllo v. United States,* 533 U.S. 27, 34 (2001).

[^2]: Ian Goodfellow et al., *Deep Learning* (Cambridge, MA: MIT Press, 2016), chaps. 1, 9, [https://www.deeplearningbook.org](https://www.deeplearningbook.org/).

[^3]: Alexey Dosovitskiy et al., “An Image Is Worth 16x16 Words: Transformers for Image Recognition at Scale” (paper presented at the Ninth International Conference on Learning Representations, 2021), <https://arxiv.org/abs/2010.11929>.

[^4]: Wen-Jing Yan et al., “How Fast Are the Leaked Facial Expressions: The Duration of Micro-Expressions,” *Journal of Nonverbal Behavior* 37, no. 4 (2013): 217, <https://doi.org/10.1007/s10919-013-0159-8>.

[^5]: Goodfellow, Bengio, and Courville, *Deep Learning*, chap. 10. For an application of this approach to micro-expressions, see Michiel Verburg and Vlado Menkovski, “Micro-Expression Detection in Long Videos Using Optical Flow and Recurrent Neural Networks,” in *14th IEEE International Conference on Automatic Face and Gesture Recognition* (2019), 1-6, <https://doi.org/10.1109/FG.2019.8756588>.

[^6]: Berthold K. P. Horn and Brian G. Schunck, “Determining Optical Flow,” *Artificial Intelligence* 17, nos. 1-3 (1981): 185, <https://doi.org/10.1016/0004-3702(81)90024-2>.

[^7]: Verburg and Menkovski, “Micro-Expression Detection,” 1-6. For the muscles underlying individual Action Units, see Lisa Feldman Barrett et al., “Emotional Expressions Reconsidered: Challenges to Inferring Emotion from Human Facial Movements,” *Psychological Science in the Public Interest* 20, no. 1 (2019): 15, fig. 5, <https://doi.org/10.1177/1529100619832930>.

[^8]: Wim Verkruysse, Lars O. Svaasand, and J. Stuart Nelson, “Remote Plethysmographic Imaging Using Ambient Light,” *Optics Express* 16, no. 26 (2008): 21434, <https://doi.org/10.1364/OE.16.021434>.

[^9]: Aviad Maizels, Yonatan Wexler, and Avi Barliya, Using Facial Skin Micromovements to Identify a User, U.S. Patent No. 12,216,749, issued February 4, 2025, detailed description (assigned to Q (Cue) Ltd., now Apple Inc.).

[^10]: Paul Ekman, Wallace V. Friesen, and Joseph C. Hager, *Facial Action Coding System: Investigator's Guide* (Salt Lake City: Research Nexus, 2002).

[^11]: Barrett et al., “Emotional Expressions Reconsidered,” 15, fig. 5.

[^12]: Goodfellow, Bengio, and Courville, *Deep Learning*, sec. 6.2.2.3. The probabilities shown are illustrative.

[^13]: Goodfellow, Bengio, and Courville, *Deep Learning*, chap. 5; *see infra* Section III (discussing the FER+ benchmark).

[^14]: Barrett et al., “Emotional Expressions Reconsidered,” 15-16.

[^15]: Barrett et al., “Emotional Expressions Reconsidered,” 9, 28, 46.

[^16]: Barrett et al., “Emotional Expressions Reconsidered,” 47.

[^17]: Samuel D. Warren and Louis D. Brandeis, “The Right to Privacy,” *Harvard Law Review* 4, no. 5 (1890): 198.

[^18]: Warren and Brandeis, “Right to Privacy,” 205.

[^19]: Julie E. Cohen, “What Privacy Is For,” *Harvard Law Review* 126, no. 7 (2013): 1905.

[^20]: Cohen, “What Privacy Is For,” 1906.

[^21]: Joseph Raz, *The Morality of Freedom* (Oxford: Clarendon Press, 1986), 369, quoted in Daniel Susser, Beate Roessler, and Helen Nissenbaum, “Technology, Autonomy, and Manipulation,” *Internet Policy Review* 8, no. 2 (2019): 8, <https://doi.org/10.14763/2019.2.1410>.

[^22]: Susser, Roessler, and Nissenbaum, “Technology, Autonomy, and Manipulation,” 8.

[^23]: *See supra* Section I (discussing micro-expressions and remote photoplethysmography).

[^24]: Roy Maurer, “HireVue Discontinues Facial Analysis Screening,” SHRM, February 3, 2021, <https://www.shrm.org/resourcesandtools/hr-topics/talent-acquisition/pages/hirevue-discontinues-facial-analysis-screening.aspx>.

[^25]: Susser, Roessler, and Nissenbaum, “Technology, Autonomy, and Manipulation,” 5.

[^26]: *See supra* Section I (discussing the sub-perceptual signals AAR reads).

[^27]: *Olmstead v. United States*, 277 U.S. 438, 474 (1928) (Brandeis, J., dissenting).

[^28]: *Id.* at 478 (Brandeis, J., dissenting).

[^29]: *See infra* Section III.

[^30]: Lisa Feldman Barrett et al., “Emotional Expressions Reconsidered: Challenges to Inferring Emotion from Human Facial Movements,” *Psychological Science in the Public Interest* 20, no. 1 (2019): 1, <https://doi.org/10.1177/1529100619832930>.

[^31]: Barrett et al., “Emotional Expressions Reconsidered,” 1.

[^32]: Lauren Rhue, “Racial Influence on Automated Perceptions of Emotions” (unpublished manuscript, November 9, 2018), abstract, <https://ssrn.com/abstract=3281765>.

[^33]: Natasha Crampton, “Microsoft's Framework for Building AI Systems Responsibly,” *Microsoft On the Issues* (blog), June 21, 2022, <https://blogs.microsoft.com/on-the-issues/2022/06/21/microsofts-framework-for-building-ai-systems-responsibly/>.

[^34]: Daniel J. Solove, “Introduction: Privacy Self-Management and the Consent Dilemma,” *Harvard Law Review* 126, no. 7 (2013): 1880.

[^35]: 740 Ill. Comp. Stat. 14/10 (2024); *see infra* Section IV (discussing the HireVue litigation under the statute).

[^36]: *See supra* Section I (discussing how AAR reads physiological signals and the two inferences it draws from them).

[^37]: *Katz v. United States*, 389 U.S. 347, 351 (1967).

[^38]: *United States v. Dionisio*, 410 U.S. 1, 14 (1973).

[^39]: *See supra* Section I (discussing signals that largely escape the naked eye).

[^40]: *Kyllo v. United States*, 533 U.S. 27, 35 (2001).

[^41]: *Id.* at 34.

[^42]: Verkruysse, Svaasand, and Nelson, “Remote Plethysmographic Imaging,” 21434.

[^43]: *Skinner v. Ry. Lab. Execs.’ Ass’n*, 489 U.S. 602, 616 (1989).

[^44]: *Id.* at 617.

[^45]: *Carpenter v. United States*, 585 U.S. 296, 310 (2018).

[^46]: *Cf. Kyllo*, 533 U.S. at 40.

[^47]: “Apple Buys Israeli AI Startup That Interprets Facial Movements,” *Bloomberg*, January 29, 2026, <https://www.bloomberg.com/news/articles/2026-01-29/apple-buys-israeli-ai-startup-that-interprets-facial-movements>; *see also supra* Section I (discussing the Q.ai patent).

[^48]: *Cf. Chatrie v. United States*, No. 25-112, slip op. at 27 (U.S. June 29, 2026) (reasoning that users who turn on Google’s Location History do not thereby share their movements with third parties, “regardless of how many others ignore Google’s entreaties”).

[^49]: *Terry v. Ohio*, 392 U.S. 1, 21 (1968).

[^50]: *Illinois v. Wardlow*, 528 U.S. 119, 124 (2000).

[^51]: *United States v. Wood*, 106 F.3d 942, 948 (10th Cir. 1997).

[^52]: *Florida v. Harris*, 568 U.S. 237, 246-47 (2013).

[^53]: *Id.* at 246.

[^54]: Emad Barsoum et al., “Training Deep Networks for Facial Expression Recognition with Crowd-Sourced Label Distribution,” in *Proceedings of the 18th ACM International Conference on Multimodal Interaction* (New York: Association for Computing Machinery, 2016), 279, <https://doi.org/10.1145/2993148.2993165>.

[^55]: Barrett et al., “Emotional Expressions Reconsidered,” 14-16; *see also supra* Section I (discussing the ground-truth problem and context blindness).

[^56]: *Schmerber v. California*, 384 U.S. 757, 761 (1966).

[^57]: *Pennsylvania v. Muniz*, 496 U.S. 582, 592 (1990).

[^58]: *Schmerber*, 384 U.S. at 764.

[^59]: *Chavez v. Martinez*, 538 U.S. 760, 766-67 (2003) (plurality opinion).

[^60]: Fed. R. Evid. 702.

[^61]: *United States v. Scheffer*, 523 U.S. 303, 309 (1998).

[^62]: *See* Barrett et al., “Emotional Expressions Reconsidered,” 9, 28, 46.

[^63]: Fed. R. Evid. 1101(d)(3).

[^64]: *See supra* Section III (discussing the warrant requirement and why neither Amendment reaches private employers).

[^65]: 740 Ill. Comp. Stat. 14/10, 14/15(b) (2024); *see also supra* Section II (discussing releases executed as a condition of employment).

[^66]: 740 Ill. Comp. Stat. 14/10.

[^67]: *See Deyerler v. HireVue, Inc.*, No. 22 C 1284 (N.D. Ill. Feb. 26, 2024) (denying in relevant part a motion to dismiss on the allegation that HireVue collected applicants' facial geometry).

[^68]: Regulation (EU) 2024/1689 of the European Parliament and of the Council of 13 June 2024 Laying Down Harmonised Rules on Artificial Intelligence, art. 5(1)(f), 2024 O.J. (L 1689).

[^69]: *Id.* recital 44.

[^70]: Act of Sept. 30, 2026, 2026 Cal. Legis. Serv. ch. 853 (West) (to be codified at Cal. Lab. Code §§ 1580(d), 1581).

[^71]: Regulation (EU) 2024/1689, arts. 6(2)-(3), 8(1), annex III, pts. 6(b), 7(a).

[^72]: *See* Fed. R. Evid. 1101(d)(3); *supra* Section III (discussing the rules’ exemption of warrant and bail proceedings).

[^73]: *See* 740 Ill. Comp. Stat. 14/20.
