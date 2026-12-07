# Academic references for the Conrad rehabilitation project

These papers were located through Google Scholar and checked against the original paper, publisher, or PubMed page. APA 7 citations are provided for the report and presentation.

## Best references for the project

### 1. Single-camera pose measurement for exercise

Mercadal-Baudart, C., Liu, C.-J., Farrell, G., Boyne, M., González Escribano, J., Smolic, A., & Simms, C. (2024). Exercise quantification from single camera view markerless 3D pose estimation. *Heliyon, 10*(6), e27596. https://doi.org/10.1016/j.heliyon.2024.e27596

- **Why it matters:** This study calculates physiotherapy-related joint and body angles from one ordinary camera. It reported errors within 10° for many tested metrics, while also explaining that camera position, clothing, lighting, exercise type, and training data affect accuracy.
- **Use it for:** Explaining why phone-camera pose analysis is technically possible and why the project still needs real-world validation.
- [Full paper](https://pmc.ncbi.nlm.nih.gov/articles/PMC10951609/) | [Google Scholar search](https://scholar.google.com/scholar?q=%22Exercise+quantification+from+single+camera+view+markerless+3D+pose+estimation%22)

### 2. Automated scoring of rehabilitation exercises

Liao, Y., Vakanski, A., & Xian, M. (2020). A deep learning framework for assessing physical rehabilitation exercises. *IEEE Transactions on Neural Systems and Rehabilitation Engineering, 28*(2), 468–477. https://doi.org/10.1109/TNSRE.2020.2966249

- **Why it matters:** This paper presents a complete system that turns body-joint movement sequences into numerical rehabilitation quality scores and evaluates it on ten exercises.
- **Use it for:** Supporting the idea of comparing a person's movement with reference movements and producing a score.
- [Full paper](https://pmc.ncbi.nlm.nih.gov/articles/PMC7032994/) | [Google Scholar search](https://scholar.google.com/scholar?q=%22A+Deep+Learning+Framework+for+Assessing+Physical+Rehabilitation+Exercises%22)

### 3. LSTM applied to rehabilitation scoring

Mottaghi, E., & Akbarzadeh-T., M.-R. (2022). Automatic evaluation of motor rehabilitation exercises based on deep mixture density neural networks. *Journal of Biomedical Informatics, 130*, 104077. https://doi.org/10.1016/j.jbi.2022.104077

- **Why it matters:** The authors use an LSTM to learn time relationships in joint-position and joint-orientation sequences, then generate exercise performance scores using clinical reference scores during training.
- **Use it for:** Justifying LSTM as one model for analyzing how a rehabilitation movement changes over time.
- [Publisher page](https://www.sciencedirect.com/science/article/pii/S1532046422000934) | [PubMed record](https://pubmed.ncbi.nlm.nih.gov/35452866/) | [Google Scholar search](https://scholar.google.com/scholar?q=%22Automatic+Evaluation+of+Motor+Rehabilitation+Exercises+Based+on+Deep+Mixture+Density+Neural+Networks%22)

### 4. YOLO-based human pose estimation

Maji, D., Nagori, S., Mathew, M., & Poddar, D. (2022). YOLO-Pose: Enhancing YOLO for multi person pose estimation using object keypoint similarity loss. In *Proceedings of the IEEE/CVF Conference on Computer Vision and Pattern Recognition Workshops* (pp. 2637–2646).

- **Why it matters:** This paper describes a YOLO-based system that detects people and their 2D body keypoints in one pass.
- **Use it for:** Explaining the pose-detection stage that turns video frames into skeleton landmarks. The project's installed Ultralytics pose model is a related YOLO-style implementation, not the exact model evaluated in this paper.
- [Full paper](https://openaccess.thecvf.com/content/CVPR2022W/ECV/html/Maji_YOLO-Pose_Enhancing_YOLO_for_Multi_Person_Pose_Estimation_Using_Object_CVPRW_2022_paper.html) | [Google Scholar search](https://scholar.google.com/scholar?q=%22YOLO-Pose%3A+Enhancing+YOLO+for+Multi+Person+Pose+Estimation%22)

### 5. Why compare TCN with LSTM

Bai, S., Kolter, J. Z., & Koltun, V. (2018). An empirical evaluation of generic convolutional and recurrent networks for sequence modeling. *arXiv*. https://doi.org/10.48550/arXiv.1803.01271

- **Why it matters:** This influential sequence-modeling study found that a simple temporal convolutional architecture outperformed canonical recurrent networks such as LSTMs across a range of benchmark tasks and often retained longer effective memory.
- **Use it for:** Explaining why the project tests a TCN as well as an LSTM. This paper did not test rehabilitation videos, so it does not prove that TCN is always better for rehabilitation.
- [Full paper](https://arxiv.org/abs/1803.01271) | [Google Scholar search](https://scholar.google.com/scholar?q=%22An+Empirical+Evaluation+of+Generic+Convolutional+and+Recurrent+Networks+for+Sequence+Modeling%22)

### 6. Original LSTM paper

Hochreiter, S., & Schmidhuber, J. (1997). Long short-term memory. *Neural Computation, 9*(8), 1735–1780. https://doi.org/10.1162/neco.1997.9.8.1735

- **Why it matters:** This is the original LSTM paper. LSTM was designed to learn relationships across long sequences while reducing the decaying-gradient problem found in earlier recurrent networks.
- **Use it for:** Defining LSTM in the technical method section.
- [Publisher page](https://direct.mit.edu/neco/article/9/8/1735/6109/Long-Short-Term-Memory) | [Google Scholar search](https://scholar.google.com/scholar?q=%22Long+Short-Term+Memory%22+Hochreiter+Schmidhuber)

## Ready-to-use paragraph for the report

Single-camera pose estimation can turn an ordinary exercise video into measurable body landmarks and joint-angle metrics, although accuracy can change with camera position, lighting, clothing, exercise type, and the training data used (Mercadal-Baudart et al., 2024). Previous research has shown that deep learning can convert skeletal movement sequences into rehabilitation exercise quality scores (Liao et al., 2020), and LSTM networks have specifically been used to learn the temporal structure of rehabilitation movements (Mottaghi & Akbarzadeh-T., 2022). Based on this research, our prototype uses a YOLO-style pose model to extract body keypoints from each frame, then compares the resulting time sequence using both an LSTM and a temporal convolutional network (TCN). TCN is included because convolutional sequence models have performed strongly against recurrent models on general sequence benchmarks (Bai et al., 2018). Our current scores measure visible movement similarity for an engineering prototype; they are not medical diagnoses or clinical safety decisions.

## Suggested in-text citations by section

- **Problem and need:** (Liao et al., 2020)
- **Single-camera feasibility and limitations:** (Mercadal-Baudart et al., 2024)
- **YOLO pose detection:** (Maji et al., 2022)
- **LSTM method:** (Hochreiter & Schmidhuber, 1997; Mottaghi & Akbarzadeh-T., 2022)
- **TCN comparison:** (Bai et al., 2018)

## Important evidence limit

These papers support the technical idea behind the project. They do not clinically validate this project's current TCN or LSTM scores. A stronger competition study should collect labelled performances from multiple consenting people and evaluate on participants who were completely excluded from training.
