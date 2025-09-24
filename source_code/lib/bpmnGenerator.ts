export class BPMNGenerator {
    generateBPMN(processId: string = 'mandatoryItemsValidationProcess'): string {
        return `<?xml version="1.0" encoding="UTF-8"?>
<definitions xmlns="http://www.omg.org/spec/BPMN/20100524/MODEL" 
  xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" 
  xmlns:flowable="http://flowable.org/bpmn" 
  xmlns:bpmndi="http://www.omg.org/spec/BPMN/20100524/DI" 
  xmlns:omgdc="http://www.omg.org/spec/DD/20100524/DC" 
  xmlns:omgdi="http://www.omg.org/spec/DD/20100524/DI" 
  typeLanguage="http://www.w3.org/2001/XMLSchema" 
  expressionLanguage="http://www.w3.org/1999/XPath" 
  targetNamespace="http://flowable.org/test">
  
  <process id="${processId}" name="Mandatory Items Validation Process" isExecutable="true">
    <startEvent id="startEvent" />
    
    <scriptTask id="extractSummary" name="Extract BOM Summary" scriptFormat="groovy" flowable:autoStoreVariables="false">
      <script><![CDATA[
        def bomDetails = execution.getVariable("bomDetails")
        def hasNetworkItem = false
        def hasCloudInternet = false
        def hasCompute = false
        def hasComputePaaS = false
        def hasStorage = false
        
        // Parse BOM and extract flags
        if (bomDetails?.selections) {
          bomDetails.selections.each { selection ->
            def categoryName = selection.name?.toLowerCase()
            
            if (categoryName?.contains('network')) {
              hasNetworkItem = true
              selection.products?.each { product ->
                if (product.product?.toLowerCase().contains('internet')) {
                  hasCloudInternet = true
                }
              }
            }
            
            if (categoryName?.contains('compute')) {
              hasCompute = true
            }
            
            if (categoryName?.contains('paas')) {
              hasComputePaaS = true
            }
            
            if (categoryName?.contains('storage')) {
              selection.products?.each { product ->
                product.planRows?.each { row ->
                  if (row.quantity >= 50) {
                    hasStorage = true
                  }
                }
              }
            }
          }
        }
        
        execution.setVariable("hasNetworkItem", hasNetworkItem)
        execution.setVariable("hasCloudInternet", hasCloudInternet)
        execution.setVariable("hasCompute", hasCompute)
        execution.setVariable("hasComputePaaS", hasComputePaaS)
        execution.setVariable("hasStorage", hasStorage)
      ]]></script>
    </scriptTask>
    
    <serviceTask id="validateMandatoryItems" name="Validate Mandatory Items" flowable:type="dmn">
      <extensionElements>
        <flowable:field name="decisionTableReferenceKey">
          <flowable:string><![CDATA[mandatoryItemsValidation]]></flowable:string>
        </flowable:field>
        <flowable:field name="decisionTaskThrowErrorOnNoHits">
          <flowable:string><![CDATA[false]]></flowable:string>
        </flowable:field>
      </extensionElements>
    </serviceTask>
    
    <endEvent id="endEvent" />
    
    <sequenceFlow id="flow1" sourceRef="startEvent" targetRef="extractSummary" />
    <sequenceFlow id="flow2" sourceRef="extractSummary" targetRef="validateMandatoryItems" />
    <sequenceFlow id="flow3" sourceRef="validateMandatoryItems" targetRef="endEvent" />
  </process>
</definitions>`;
    }
}